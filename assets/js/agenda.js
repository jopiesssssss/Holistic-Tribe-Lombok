(function () {
  'use strict';
  const zone = 'Asia/Makassar';
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const order = [1, 2, 3, 4, 5, 6, 0];
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function localNow(now = new Date()) {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {timeZone:zone, year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', hourCycle:'h23'}).formatToParts(now).map(p => [p.type, p.value]));
    return {date:`${p.year}-${p.month}-${p.day}`, time:`${p.hour}:${p.minute}`, day:new Date(`${p.year}-${p.month}-${p.day}T12:00:00Z`).getUTCDay()};
  }
  function isUpcoming(event, now = localNow()) {
    const end = event.endDate || event.date;
    return end > now.date || (end === now.date && (!event.endTime || event.endTime > now.time));
  }
  function isCurrent(lesson, now = localNow()) {
    return (!lesson.validFrom || lesson.validFrom <= now.date) && (!lesson.validUntil || lesson.validUntil >= now.date);
  }
  function withinRange(event, from, to) {
    return (!from || (event.endDate || event.date) >= from) && (!to || event.date <= to);
  }
  function formatDate(value) {
    return new Intl.DateTimeFormat('en-GB', {day:'numeric', month:'short', year:'numeric', timeZone:'UTC'}).format(new Date(value+'T12:00:00Z'));
  }
  function matchesPractice(item, practice) { return !practice || (item.practices || [item.type]).includes(practice); }
  // Each occurrence belongs to its actual calendar date in Lombok.
  function upcomingWeek(weekly, now, selection='all') {
    const groups=[];
    for (let offset=0;offset<7;offset++) {
      const weekday=(now.day+offset)%7;
      if (!(selection==='all'||selection===String(weekday)||selection===(offset===0?'today':offset===1?'tomorrow':'-'))) continue;
      const date=new Date(Date.parse(now.date+'T12:00:00Z')+offset*86400000).toISOString().slice(0,10);
      const items=weekly.filter(x=>x.days.includes(weekday) && isCurrent(x,{date}) && (offset>0 || !x.time || x.time>now.time))
        .sort((a,b)=>a.time.localeCompare(b.time));
      if(items.length) groups.push({date,weekday,items});
    }
    return groups;
  }
  function dayInfo(now,offset){
    const date=new Date(Date.parse(now.date+'T12:00:00Z')+offset*86400000).toISOString().slice(0,10);
    return {date,weekday:(now.day+offset)%7};
  }
  function programme(data,now,match=()=>true){
    const schedule=upcomingWeek(data.weekly.filter(match),now);
    return Array.from({length:7},(_,offset)=>{
      const {date,weekday}=dayInfo(now,offset);
      const classes=schedule.find(g=>g.date===date)?.items||[];
      const starts=data.events.filter(x=>x.date===date && match(x) && (offset || !x.time || x.time>now.time));
      return {date,weekday,offset,items:[...classes,...starts].sort((a,b)=>(a.time||'24:00').localeCompare(b.time||'24:00'))};
    });
  }
  // Short, stable links keep the channel readable. The date is local to Lombok.
  const site='https://www.holistictribelombok.com';
  function shareCode(item,date){
    let hash=2166136261;
    for(const c of item.id)hash=Math.imul(hash^c.charCodeAt(0),16777619)>>>0;
    return date.slice(2).replace(/-/g,'')+'-'+hash.toString(36);
  }
  function sharedSession(data,code){
    const parts=/^(\d{2})(\d{2})(\d{2})-[a-z0-9]{1,7}$/.exec(code);
    if(!parts)return null;
    const date='20'+parts[1]+'-'+parts[2]+'-'+parts[3];
    const matches=[...data.weekly,...data.events].filter(x=>shareCode(x,date)===code && validSession(x,date));
    return matches.length===1?{item:matches[0],date}:null;
  }
  function activityLabel(item,date){
    const weekly=cadence(item,date)==='weekly';
    if(isEvent(item))return weekly?'Weekly '+item.type.toLowerCase():item.type;
    return weekly?'Weekly class':'Class by date';
  }
  function activityText(item,date){
    const label=activityLabel(item,date);
    const duration=item.endDate>date?' · '+(1+(Date.parse(item.endDate)-Date.parse(date))/86400000)+' days':'';
    const place=item.location.replace('Namaha Yoga & Pilates by Indra,','Namaha,')
      .replace('Flowers & Fire Seaside Yoga,','Flowers & Fire Seaside,')
      .replace('H2O Yoga & Meditation,','H2O,').replace(', Kuta Lombok',', Kuta').replace(', ',' · ');
    const title=(item.time?item.time+' · ':'')+item.title;
    return '*'+title+'*\n'+place+'\n'+(label==='Class by date'?'':(isEvent(item)?'✨ ':'')+'_'+label+duration+'_\n')+site+'/e/'+shareCode(item,date);
  }
  function daySections(group){
    const date=new Intl.DateTimeFormat('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric',timeZone:'UTC'}).format(new Date(group.date+'T12:00:00Z'));
    const header='🌴 *HOLISTIC TRIBE LOMBOK*\n_'+date+'_';
    const sections=[];
    for(const x of group.items){
      const name=!x.time?'✨ *STARTING TODAY*':x.time<'12:00'?'☀️ *MORNING*':x.time<'18:00'?'🌿 *AFTERNOON*':'🌙 *EVENING*';
      if(sections.at(-1)?.name!==name)sections.push({name,rows:[]});
      sections.at(-1).rows.push(activityText(x,group.date));
    }
    const intro="Good morning, beautiful people!\n\nHere's what's happening today across Lombok and the Gili Islands.";
    const footer='━━━━━━━━━━━━━━\n\nAll times are local (WITA). Please check availability and book directly with the hosts.\n\n*Explore the full agenda & book your experience*\n'+site+'/agenda/\n\nEnjoy your day on the island. 🤍\n\n_Holistic Tribe Lombok_';
    return {header,sections,intro,footer};
  }
  function dayText(group){
    const {header,sections,intro,footer}=daySections(group);
    if(!sections.length)return header+'\n\nNo further listings for this date. Check the studio timetables for more options.\n'+site+'/agenda/';
    return [header,intro,...sections.map(s=>[s.name,...s.rows].join('\n\n')),footer].join('\n\n');
  }
  const whatsappUrl=text=>'https://wa.me/?text='+encodeURIComponent(text);
  // Only for the click-to-chat URL. The full update remains available for copying.
  function shareParts(group){
    if(whatsappUrl(dayText(group)).length<=1950)return [];
    const {header,sections}=daySections(group);
    const parts=[];
    for(const {name,rows} of sections){
      const start=header+'\n'+name+' · WITA';
      let part=start;
      for(const row of rows){
        if(part!==start&&whatsappUrl(part+'\n\n'+row).length>1950){
          parts.push(part);
          part=start;
        }
        part+='\n\n'+row;
      }
      parts.push(part);
    }
    return parts;
  }
  // The scheduled edition includes classes starting at 06:00, even while it is being prepared.
  function shareWeek(data,now){
    return programme(data,now.time>='06:00'&&now.time<'06:10'?{...now,time:'05:59'}:now);
  }
  // The schedule includes single-date classes. A weekday alone is not proof of recurrence.
  function validSession(item,date){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return false;
    const at=new Date(date+'T12:00:00Z');
    if(!Number.isFinite(at.getTime()) || at.toISOString().slice(0,10)!==date)return false;
    if(item.date)return date===item.date;
    return item.days.includes(at.getUTCDay()) && isCurrent(item,{date}) && date>=(item.validFrom||item.checkedAt||'');
  }
  function cadence(item,date){
    if(item.date)return 'event';
    const at=Date.parse(date+'T12:00:00Z');
    return [-7,7].some(offset=>validSession(item,new Date(at+offset*86400000).toISOString().slice(0,10)))?'weekly':'class';
  }
  function isEvent(item){
    return !!item.date||['Workshop','Training','Retreat'].includes(item.type);
  }
  // Workshops entered in a studio timetable also belong in the dated calendar.
  // Never extrapolate past the studio's published validity window.
  function datedEvents(data,now){
    const events=data.events.filter(x=>isUpcoming(x,now));
    for(const entry of data.weekly.filter(isEvent)){
      const start=entry.validFrom>now.date?entry.validFrom:now.date;
      const end=entry.validUntil||dayInfo(now,6).date;
      for(let d=start;d<=end;d=new Date(Date.parse(d+'T12:00:00Z')+86400000).toISOString().slice(0,10)){
        if(!validSession(entry,d))continue;
        const occurrence={...entry,date:d};
        if(isUpcoming(occurrence,now)&&!events.some(x=>x.date===d&&x.facilitatorId===entry.facilitatorId&&x.title===entry.title&&x.time===entry.time))events.push(occurrence);
      }
    }
    return events;
  }
  function detailUrl(item,date=item.date){
    return '/agenda/event/?'+new URLSearchParams({id:item.id,date}).toString();
  }
  const logic = {shareWeek,shareParts,shareCode,sharedSession,activityLabel,activityText,whatsappUrl,datedEvents,isEvent,validSession,cadence,detailUrl,programme, dayText, upcomingWeek, localNow, isUpcoming, isCurrent, withinRange, matchesPractice};
  if (typeof window !== 'undefined') window.HTLAgendaLogic = logic;
  if (typeof module !== 'undefined' && module.exports) module.exports = logic;
  if (typeof document === 'undefined' || !document.querySelector('.agenda-page')) return;
  const data = window.HTL_AGENDA;
  if (!data) return;
  const $ = selector => document.querySelector(selector);
  const providers = new Map((window.HTL_DATA?.facilitators || []).map(f => [f.id, f]));
  const params = new URLSearchParams(location.search);
  let tab = params.get('view') === 'events' ? 'events' : 'weekly';
  let kind = ['weekly','class','event'].includes(params.get('kind'))?params.get('kind'):'';
  let day = /^(today|tomorrow|[0-6])$/.test(params.get('day')) ? params.get('day') : 'all';
  const search = $('#agenda-search'), area = $('#agenda-area'), type = $('#agenda-type'), practice = $('#agenda-practice');
  const from = $('#agenda-from'), to = $('#agenda-to');
  from.value=params.get('from')||'';
  to.value=params.get('to')||'';
  search.value = params.get('q') || '';
  if (Array.from(practice.options).some(o => o.value === params.get('practice'))) practice.value = params.get('practice');
  if (Array.from(area.options).some(o => o.value === params.get('area'))) area.value = params.get('area');
  const tabs = Array.from(document.querySelectorAll('[data-agenda-tab]'));
  function matches(item) {
    const f = providers.get(item.facilitatorId);
    const text = [item.title, item.location, item.summary, f?.name, f?.region].join(' ').toLowerCase();
    return (!search.value.trim() || text.includes(search.value.trim().toLowerCase())) && (!area.value || item.area === area.value) && (!type.value || item.type === type.value) && matchesPractice(item, practice.value);
  }
  function providerLink(item) {
    const f = providers.get(item.facilitatorId);
    return f ? `<a class="agenda-provider" href="${esc(f.url)}">${esc(f.name)}</a>` : '';
  }
  function source(item) {
    return `<div class="agenda-card-links"><a class="agenda-book" href="${esc(detailUrl(item))}" aria-label="Details for ${esc(item.title)}">Details <span aria-hidden="true">→</span></a><span class="agenda-checked">Source checked ${formatDate(item.checkedAt)}</span></div>`;
  }
  function weeklyCard(item,date) {
    const frequency=cadence(item,date);
    const label=isEvent(item)?(frequency==='weekly'?'Weekly event':item.endDate&&item.endDate!==item.date?'Multi-day event':'Special event'):
      frequency==='weekly'?'Weekly class':'Class by date';
    const f=providers.get(item.facilitatorId);
    const duration=item.endDate&&item.endDate!==item.date?'Until '+formatDate(item.endDate):'';
    const where=item.location===f?.name ? f.region : f&&item.location.startsWith(f.name+', ')?item.location.slice(f.name.length+2):item.location;
    const time=item.time?esc(item.time):'Starts';
    const end=item.time&&item.endTime?'until '+esc(item.endTime):duration||'WITA';
    return `<article class="slot agenda-card" data-cadence="${isEvent(item)?'event':frequency}"><div class="agenda-time">${time}<small>${esc(end)}</small></div><div class="agenda-card-copy"><div class="session-label"><span class="agenda-kind">${esc(item.type)}</span><span class="cadence">${label}</span></div><h3><a href="${esc(detailUrl(item,date))}">${esc(item.title)}</a></h3><div class="where">${providerLink(item)}<span>${esc(where)}</span></div></div><a class="slot-link" href="${esc(detailUrl(item,date))}" aria-label="Details for ${esc(item.title)} at ${esc(item.location)}">Details →</a></article>`;
  }
  function eventCard(item, now) {
    const f = providers.get(item.facilitatorId);
    const started = item.date < now.date || (item.date === now.date && item.time && item.time <= now.time);
    const date = formatDate(item.date)+(item.endDate && item.endDate !== item.date ? ' – '+formatDate(item.endDate) : '');
    return `<article class="agenda-card dated-card">${f?.image?.startsWith('/assets/') ? `<img class="agenda-event-image" src="${esc(f.image)}" alt="${esc(f.name)}" width="240" height="180" loading="lazy" />` : `<div class="date-tile"><b>${item.date.slice(8)}</b>${formatDate(item.date).split(' ')[1]}</div>`}<div class="agenda-card-copy"><div class="agenda-event-meta"><span class="agenda-kind">${esc(item.type)}</span>${started ? '<span class="agenda-ongoing">In progress</span>' : ''}</div><p class="agenda-event-date">${date}</p><h3><a href="${esc(detailUrl(item))}">${esc(item.title)}</a></h3>${providerLink(item)}<p class="agenda-location">${esc(item.location)}${item.time ? ' · '+esc(item.time)+(item.endTime ? '–'+esc(item.endTime) : '')+' WITA' : ''}</p>${item.summary?'<p>'+esc(item.summary)+'</p>':''}${source(item)}</div></article>`;
  }
  function studioMatches(item) {
    const f = providers.get(item.facilitatorId);
    const q = search.value.trim().toLowerCase();
    return matchesPractice(item, practice.value) && (!area.value || item.area === area.value) &&
      (!q || [f?.name, f?.region, item.summary,...item.practices].join(' ').toLowerCase().includes(q)) &&
      matchesPractice(item,type.value);
  }
  function updateTypes() {
    const now=localNow();
    const types = [...new Set(tab==='weekly' ?
      [...programme(data,now).flatMap(g=>g.items.map(x=>x.type)),...data.schedules.flatMap(x=>x.practices)] :
      datedEvents(data,now).map(x=>x.type))].sort();
    const selected=type.value || params.get('activity');
    params.delete('activity');
    type.innerHTML = '<option value="">All activities</option>'+types.map(x => `<option value="${esc(x)}">${esc(x)}</option>`).join('');
    type.value = types.includes(selected) ? selected : '';
  }
  function alternative(){
    const filters=new URLSearchParams();
    if(area.value)filters.set('place',area.value);
    const category=practice.value||type.value;
    if(providers.size && Array.from(providers.values()).some(f=>f.publicationStatus==='published'&&f.categories.includes(category))) filters.set('practice',category);
    if(kind && tab==='weekly')return '<div class="agenda-empty"><h3>No matching activities on these dates.</h3><button type="button" class="agenda-reset" data-empty-reset>Show the full week</button> <a class="agenda-book" href="/agenda/?view=events">Browse events & retreats →</a></div>';
    return `<div class="agenda-empty"><h3>No matching sessions for this selection.</h3><p>Check with a local facilitator for private sessions or other dates.</p><a class="agenda-book" href="/facilitators/?${esc(filters.toString())}">Explore facilitators ↗</a> <button type="button" class="agenda-reset" data-empty-reset>Reset filters</button></div>`;
  }
  const mobileFilter=$('#open-filters');
  mobileFilter.addEventListener('click',()=>mobileFilter.setAttribute('aria-expanded',String(mobileFilter.getAttribute('aria-expanded')!=='true')));
  function render() {
    const selection=[search.value,area.value&&area.selectedOptions[0]?.textContent,practice.value,type.value].filter(Boolean);
    mobileFilter.textContent=selection.length?'Filters · '+selection.join(' · '):'Search & filters';
    const now = localNow();
    const url = new URL(location.href);
    const state={kind:tab==='weekly'?kind:'',practice:practice.value,q:search.value,area:area.value,activity:type.value,day:tab==='weekly'&&day!=='all'?day:'',from:tab==='events'?from.value:'',to:tab==='events'?to.value:''};
    for (const [key,value] of Object.entries(state)) {
      if(value)url.searchParams.set(key,value);
      else url.searchParams.delete(key);
    }
    if(location.href!==url.href)history.replaceState(null,'',url);
    const buttons=$('[data-agenda-days]');
    const week=programme(data,now,matches);
    $('#island-now').textContent=days[now.day]+', '+formatDate(now.date)+' · '+now.time+' WITA (UTC+8)';
    const dateOptions=[['all','Full week','7 days'],...week.map(g=>[g.offset===0?'today':g.offset===1?'tomorrow':String(g.weekday),g.offset===0?'Today':g.offset===1?'Tomorrow':days[g.weekday].slice(0,3),formatDate(g.date).slice(0,-5)])];
    if(!dateOptions.some(x=>x[0]===day))day=day===String(now.day)?'today':'tomorrow';
    if(buttons.dataset.date!==now.date){
      buttons.innerHTML=dateOptions.map(([value,label,detail])=>`<button type="button" data-day="${value}">${label}<small>${detail}</small></button>`).join('');
      buttons.dataset.date=now.date;
    }
    for(const button of buttons.children)button.setAttribute('aria-pressed',String(day===button.dataset.day));
    for(const button of document.querySelectorAll('[data-cadence-filter]')){
      button.setAttribute('aria-pressed',String(kind===button.dataset.cadenceFilter));
    }
    const selectedWeek=week.map(g=>({...g,items:g.items.filter(item=>!kind||(isEvent(item)?'event':cadence(item,g.date))===kind)}));
    const groups=selectedWeek.filter(g=>g.items.length && (day==='all'||day===dateOptions[1+g.offset][0]));
    const slots=groups.reduce((sum,g)=>sum+g.items.length,0);
    const studios=kind?[]:data.schedules.filter(studioMatches);
    $('[data-weekly-list]').innerHTML=groups.map(g=>`<section class="agenda-day-group"><h3 class="agenda-day-heading">${g.offset===0?'Today':g.offset===1?'Tomorrow':days[g.weekday]} · ${formatDate(g.date)} <small>${g.items.length} ${g.items.length===1?'activity':'activities'}</small></h3>${g.items.map(x=>weeklyCard(x,g.date)).join('')}</section>`).join('') || (studios.length?'':alternative());
    const studioTitle=studios.length===1?'studio timetable':'studio timetables';
    $('.studio-section').hidden=!studios.length;
    $('.studio-section h2').textContent=slots?'More studio timetables':'Check the studio directly';
    $('.studio-section p').textContent=slots?'Open the studio’s calendar for additional times.':'No individual times are listed for this selection. Check the studio calendar for availability on your day.';
    $('[data-weekly-count]').textContent=(slots?`${slots} upcoming ${slots===1?'activity':'activities'}`:'')+(slots&&studios.length?' · ':'')+(studios.length?`${studios.length} ${studioTitle}`:'');
    $('[data-studio-list]').innerHTML=studios.map(item=>{
      const f=providers.get(item.facilitatorId);
      return `<article class="studio-card"><span class="small-label">${esc(f.region)}</span><h3>${esc(f.name)}</h3><p>${esc(item.summary)}</p><a href="${esc(item.link)}" target="_blank" rel="noopener">Open live timetable ↗</a></article>`;
    }).join('');
    const invalid = from.value && to.value && from.value > to.value;
    const events = datedEvents(data,now).filter(x => matches(x) && withinRange(x,from.value,to.value)).sort((a,b) => a.date.localeCompare(b.date) || (a.time||'').localeCompare(b.time||''));
    $('[data-events-count]').textContent = invalid ? 'Choose an end date on or after the start date.' : `${events.length} upcoming ${events.length===1?'event':'events'} · times in WITA`;
    $('[data-dated-list]').innerHTML = invalid ? '<div class="agenda-empty">The end date must be on or after the start date.</div>' : events.map((x,i) => (i && events[i-1].date.slice(0,7)===x.date.slice(0,7)?'':'<h3 class="month-label">'+new Intl.DateTimeFormat('en-GB',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(x.date))+'</h3>') + eventCard(x,now)).join('') || alternative();
    document.querySelectorAll('[data-empty-reset]').forEach(button => button.addEventListener('click',reset));
  }
  function setTab(value, focus=false) {
    tab=value;
    tabs.forEach(button => {const selected=button.dataset.agendaTab===tab;button.setAttribute('aria-selected',String(selected));button.tabIndex=selected?0:-1;if(selected&&focus)button.focus();});
    $('#weekly-panel').hidden=tab!=='weekly';$('#events-panel').hidden=tab!=='events';
    const url=new URL(location.href);if(tab==='events')url.searchParams.set('view','events');else url.searchParams.delete('view');history.replaceState(null,'',url);
    updateTypes();render();
  }
  function reset() {kind='';search.value='';area.value='';type.value='';practice.value='';from.value='';to.value='';day='all';render();}
  document.querySelectorAll('[data-cadence-filter]').forEach(button=>button.addEventListener('click',()=>{
    kind=button.dataset.cadenceFilter;render();
  }));
  tabs.forEach(button => {button.addEventListener('click',() => setTab(button.dataset.agendaTab));button.addEventListener('keydown',e => {if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();setTab(e.key==='Home'?'weekly':e.key==='End'?'events':tab==='weekly'?'events':'weekly',true);}});});
  $('[data-agenda-days]').addEventListener('click',e=>{const button=e.target.closest('[data-day]');if(button){day=button.dataset.day;render();}});
  [search,area,type,practice,from,to].forEach(input=>input.addEventListener(input===search?'input':'change',render));
  $('[data-agenda-reset]').addEventListener('click',reset);
  const dialog=$('#share-agenda'),selectDay=$('#share-day'),message=$('#share-message'),status=$('#copy-status');
  const partSelect=$('#share-part'), preview=$('#share-preview');
  function prepareMessage(resetPart=false){
    const group=shareWeek(data,localNow()).find(g=>g.date===selectDay.value);
    status.textContent='';
    if(!group){dialog.close();return;}
    const parts=shareParts(group);
    const part=resetPart?0:Number(partSelect.value);
    $('#share-options').hidden=!parts.length;
    partSelect.innerHTML='<option value="0">Full day · copy text</option>'+parts.map((p,i)=>
      `<option value="${i+1}">Part ${i+1} of ${parts.length} · ${esc(p.split('\n')[2].split('*')[1])}</option>`).join('');
    partSelect.selectedIndex=part<=parts.length?part:0;
    message.value=parts[partSelect.selectedIndex-1]||dayText(group);
    const link=$('#send-day');
    link.href=whatsappUrl(message.value);
    link.hidden=link.href.length>1950;
    if(link.hidden)status.textContent='Copy the full day or select a part to share via WhatsApp.';
    preview.innerHTML=message.value.split('\n').map(line=>{
      if(line.startsWith(site+'/'))return `<a href="${esc(line)}" target="_blank" rel="noopener">${esc(line)}</a>`;
      return esc(line).replace(/\*([^*]+)\*/g,'<strong>$1</strong>').replace(/_([^_]+)_/g,'<em>$1</em>');
    }).join('\n');
    if(resetPart)preview.scrollTop=0;
    message.hidden=true;preview.hidden=false;
  }
  function openShare(requested){
    const week=shareWeek(data,localNow());
    selectDay.innerHTML=week.map(g=>`<option value="${g.date}">${days[g.weekday]}, ${formatDate(g.date)}</option>`).join('');
    const chosen=week.find(g=>g.date===requested);
    if(requested&&!chosen)return;
    const active=week.find(g=>day===String(g.weekday));
    selectDay.selectedIndex=chosen?.offset??(day==='tomorrow'?1:day==='today'?0:active?.offset??(week[0].items.length?0:1));
    prepareMessage(true);dialog.showModal();
  }
  $('.day-share').addEventListener('click',()=>openShare());
  selectDay.addEventListener('change',()=>prepareMessage(true));
  partSelect.addEventListener('change',()=>{prepareMessage();preview.scrollTop=0;});
  $('#copy-day').addEventListener('click',async()=>{
    prepareMessage();
    if(!dialog.open)return;
    try{await navigator.clipboard.writeText(message.value);status.textContent='Copied. Paste into your chat or channel.';}
    catch{message.hidden=false;preview.hidden=true;message.focus();message.select();status.textContent='Select Copy on your device.';}
  });
  const requested=new URLSearchParams(location.search).get('share');
  if(requested)openShare(requested);
  dialog.addEventListener('close',()=>{
    const url=new URL(location.href);
    url.searchParams.delete('share');
    history.replaceState(null,'',url);
  });
  setTab(tab);
  // Keep a tab left open overnight current in Lombok time, without a rebuild.
  setInterval(()=>{if(!document.hidden && !document.activeElement?.closest('.agenda-card,.studio-card,.agenda-empty'))render()},60000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){updateTypes();render();}});
})();
