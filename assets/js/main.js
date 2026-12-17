(function(){
const sourceData = window.HTL_DATA || { facilitators: [], events: [], categories: [] };
const data = { ...sourceData, facilitators: sourceData.facilitators.filter(f => f.publicationStatus !== "review").sort((a,b) => Number(!!b.contentSubmitted)-Number(!!a.contentSubmitted) || (a.editorialOrder ?? 99)-(b.editorialOrder ?? 99)) };
const availableCategories = data.categories.filter(cat => data.facilitators.some(f => f.categories.includes(cat)));
const $ = (sel, root=document) => root.querySelector(sel);
const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));
const escapeHtml = (str='') => String(str).replace(/[&<>'"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[ch]));
const parseLocalDate = (dateStr) => { const [y,m,d] = dateStr.split('-').map(Number); return new Date(y, m-1, d); };
const formatDate = (date) => date.toLocaleDateString('en-US', { day:'numeric', month:'short', year:'numeric' });
const formatLongDate = (date) => date.toLocaleDateString('en-US', { weekday:'long', day:'numeric', month:'long', year:'numeric' });
const toYMD = (date) => date.getFullYear() + '-' + String(date.getMonth()+1).padStart(2,'0') + '-' + String(date.getDate()).padStart(2,'0');

function facilitatorUrl(f, prefix=''){ return prefix + f.url; }
function chips(items=[]){ return [...new Set(items)].slice(0,6).map(c => '<span class="chip">'+escapeHtml(c)+'</span>').join(''); }
function eventEnd(evt){ return evt.endDate || evt.date; }
function isUpcoming(evt){ return eventEnd(evt) >= toYMD(new Date()); }
function upcomingEvents(limit=4){ const upcoming = data.events.filter(isUpcoming).sort((a,b)=>a.date.localeCompare(b.date)); return upcoming.slice(0,limit); }
function eventDateText(evt){ const start = parseLocalDate(evt.date); return evt.endDate ? formatDate(start)+' – '+formatDate(parseLocalDate(evt.endDate)) : formatDate(start); }

const cardPreviews = {
  "/assets/images/providers/slow-spa-and-yoga-gili-air.webp": "/assets/images/previews/slow-spa-and-yoga-gili-air.webp",
  "/assets/images/providers/glaze-house-of-wellness-kuta-lombok.webp": "/assets/images/previews/glaze-house-of-wellness-kuta-lombok.webp",
  "/assets/images/providers/mana-yoga-retreat-kuta-lombok.webp": "/assets/images/previews/mana-yoga-retreat-kuta-lombok.webp",
  "/assets/images/providers/senja-wellness-selong-selo.webp": "/assets/images/previews/senja-wellness-selong-selo.webp",
  "/assets/images/providers/shanti-yoga-lombok-kuta-lombok.webp": "/assets/images/previews/shanti-yoga-lombok-kuta-lombok.webp",
  "/assets/images/providers/xeno-fit-yoga-kuta-lombok.webp": "/assets/images/previews/xeno-fit-yoga-kuta-lombok.webp",
  "/assets/images/providers/ola-ola-yoga-selong-belanak.webp": "/assets/images/previews/ola-ola-yoga-selong-belanak.webp",
  "/assets/images/flowers-and-fire/flowers-fire-01.webp": "/assets/images/previews/flowers-fire-01.webp",
  "/assets/images/providers/gili-yoga-gili-trawangan.webp": "/assets/images/previews/gili-yoga-gili-trawangan.webp",
  "/assets/images/providers/ashtari-yoga-kuta-lombok.webp": "/assets/images/previews/ashtari-yoga-kuta-lombok.webp",
  "/assets/images/providers/seri-resort-spa-retreat-space-gili-meno.webp": "/assets/images/previews/seri-resort-spa-retreat-space-gili-meno.webp",
  "/assets/images/sunset-beach-yoga/sunset-beach-yoga-beach-hut-flowers.webp": "/assets/images/previews/sunset-beach-yoga-beach-hut-flowers.webp",
  "/assets/images/providers/ikara-yoga-kuta-lombok.webp": "/assets/images/previews/ikara-yoga-kuta-lombok.webp",
  "/assets/images/providers/xanadu-surf-yoga-kuta-lombok.webp": "/assets/images/previews/xanadu-surf-yoga-kuta-lombok.webp",
  "/assets/images/providers/rascals-yoga-kuta-lombok.webp": "/assets/images/previews/rascals-yoga-kuta-lombok.webp",
  "/assets/images/providers/puri-mas-spa-wellness-senggigi.webp": "/assets/images/previews/puri-mas-spa-wellness-senggigi.webp",
  "/assets/images/kuara/kuara-hero.webp": "/assets/images/previews/kuara-hero.webp",
  "/assets/images/providers/zora-yoga-kuta-lombok.webp": "/assets/images/previews/zora-yoga-kuta-lombok.webp"
};
function facilitatorCard(f){
  const localPhoto = (f.image || '').startsWith('/assets/');
  const visual = localPhoto ? '<img class="'+(f.id===9||f.id===24?'provider-logo':'')+'" src="'+escapeHtml(cardPreviews[f.image] || f.image)+'" alt="" loading="lazy" width="600" height="400" />' : '<span class="provider-monogram" aria-hidden="true">'+escapeHtml(f.logoText || 'HT')+'</span><span class="provider-visual-label">'+escapeHtml(f.categories[0] || 'Explore')+'</span>';
  return '<a class="island-provider-card" href="'+escapeHtml(f.url)+'"><div class="provider-visual tone-'+(f.id % 4)+'">'+visual+'</div><div class="provider-copy"><span class="small-label">'+escapeHtml(f.region)+'</span><h3>'+escapeHtml(f.name)+'</h3><p>'+escapeHtml(f.description)+'</p><div class="provider-card-bottom"><span>'+escapeHtml(f.categories.slice(0,2).join(' · '))+'</span><span class="round-arrow" aria-hidden="true">↗</span></div></div></a>';
}

function eventCard(evt){
  const f = data.facilitators.find(x => x.id === evt.facilitatorId);
  return '<button class="event-pill" type="button" data-event-id="'+evt.id+'"><div class="event-time">'+escapeHtml(evt.time || eventDateText(evt))+'</div><strong>'+escapeHtml(evt.title)+'</strong><span>'+escapeHtml((f?f.name+' · ':'')+evt.location)+'</span></button>';
}

function initNav(){
  const btn = $('[data-menu-toggle]'), links = $('[data-nav-links]');
  if(!btn || !links) return;
  btn.addEventListener('click', () => {
    links.classList.toggle('open');
    document.body.classList.toggle('menu-open', links.classList.contains('open'));
    btn.setAttribute('aria-expanded', String(links.classList.contains('open')));
    btn.setAttribute('aria-label',links.classList.contains('open')?'Close menu':'Open menu');
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&links.classList.contains('open')){btn.click();btn.focus();}
  });
  links.addEventListener('click', e => {
    if(e.target.tagName === 'A'){
      links.classList.remove('open');
      document.body.classList.remove('menu-open');
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-label','Open menu');
    }
  });
}

function initHome(){
  const preview=$('[data-next-events]');
  if(preview){
    const showNext=()=>{
      const now=window.HTLAgendaLogic.localNow();
      const available=data.events.filter(x=>window.HTLAgendaLogic.isUpcoming(x,now));
      const next=available.filter((x,i)=>available.findIndex(y=>y.facilitatorId===x.facilitatorId)===i).slice(0,3);
      preview.innerHTML=next.map(x=>'<a href="'+escapeHtml(window.HTLAgendaLogic.detailUrl(x))+'"><span>'+escapeHtml(eventDateText(x))+'</span><strong>'+escapeHtml(x.title)+' ↗</strong></a>').join('') || '<a href="/agenda/">Browse studio timetables ↗</a>';
    };
    if(window.HTLAgendaLogic)showNext();
  }
  const catGrid = $('[data-category-grid]');
  if(catGrid){
    catGrid.innerHTML = availableCategories.map(cat => {
      const count = data.facilitators.filter(f => f.categories.includes(cat)).length;
      return '<button class="category-btn" type="button" data-category="'+escapeHtml(cat)+'"><strong>'+escapeHtml(cat)+'</strong><span>'+count+' listing'+(count===1?'':'s')+'</span></button>';
    }).join('');
    catGrid.addEventListener('click', e => {
      const btn = e.target.closest('[data-category]');
      if(btn) showPractice(btn.dataset.category);
    });
  }

  const featured = $('[data-featured-facilitators]');
  const featuredToggle = $('[data-featured-toggle]');
  let featuredExpanded = false;

  function renderFeaturedFacilitators(){
    if(!featured) return;
    const items = featuredExpanded ? data.facilitators : data.facilitators.slice(0,6);
    featured.innerHTML = items.map(f => facilitatorCard(f)).join('');
    if(featuredToggle){
      featuredToggle.textContent = featuredExpanded ? 'Show fewer facilitators ↑' : 'See more facilitators ↓';
      featuredToggle.setAttribute('aria-expanded', String(featuredExpanded));
    }
  }

  renderFeaturedFacilitators();

  featuredToggle?.addEventListener('click', () => {
    featuredExpanded = !featuredExpanded;
    renderFeaturedFacilitators();
    if(!featuredExpanded && featured){
      featured.scrollIntoView({ behavior:'smooth', block:'start' });
    }
  });

  const mini = $('[data-upcoming-mini]');
  if(mini) mini.innerHTML = upcomingEvents(4).map(evt => '<a class="event-mini" href="agenda.html"><div class="event-date">'+eventDateText(evt)+'</div><strong>'+escapeHtml(evt.title)+'</strong><span>'+escapeHtml(evt.location)+'</span></a>').join('');

  $('[data-clear-practice]')?.addEventListener('click', () => {
    $('[data-practice-results]').hidden = true;
  });
}

function showPractice(category){
  const box = $('[data-practice-results]');
  const title = $('[data-practice-title]');
  const sub = $('[data-practice-sub]');
  const cards = $('[data-practice-cards]');
  if(!box) return;
  const matches = data.facilitators.filter(f => f.categories.includes(category));
  title.textContent = category;
  sub.textContent = 'Explore '+matches.length+' facilitator'+(matches.length===1?'':'s')+' offering '+category.toLowerCase()+' in Lombok.';
  cards.innerHTML = matches.map(f => facilitatorCard(f)).join('') || '<div class="empty-state">No matching facilitators yet.</div>';
  box.hidden = false;
  box.scrollIntoView({behavior:'smooth', block:'nearest'});
}

function initFacilitators(){
  const grid = $('[data-all-facilitators]');
  if(!grid) return;
  const search = $('[data-facilitator-search]');
  const filters = $('[data-facilitator-filters]');
  const count = $('[data-facilitator-count]');
  const placeSelect = $('[data-place-filter]');
  const places = {
    'tunak': {name:'Gunung Tunak',regions:['Gunung Tunak']},
    'sekotong': {name:'Sekotong',regions:['Sekotong']},
    'gili-asahan': {name:'Gili Asahan',regions:['Gili Asahan']},
    'mataram': {name:'Mataram',regions:['Mataram']},
    'north': {name:'North Lombok',regions:['Medana Bay', 'Sire Beach', 'Nipah Bay', 'Malimbu']},
    'gerupuk': {name:'Gerupuk',regions:['Gerupuk']},
    'torok': {name:'Torok Beach',regions:['Torok Beach']},
    'ekas': {name:'Ekas Bay',regions:['Ekas Bay']},
    'tampah': {name:'Tampah',regions:['Tampah']},

    'kuta': {name:'Kuta & south coast',regions:['Kuta Lombok', 'Bumbang Beach, South Lombok', 'Mawun Bay', 'Are Guling']},
    'selong-belanak': {name:'Selong Belanak',regions:['Selong Belanak', 'Serangan Beach']},
    'senggigi': {name:'Senggigi',regions:['Kerandangan / Senggigi', 'Senggigi', 'Mangsit', 'Klui Beach']},
    'gili-air': {name:'Gili Air',regions:['Gili Air']},
    'gili-trawangan': {name:'Gili Trawangan',regions:['Gili Trawangan']},
    'gili-meno': {name:'Gili Meno',regions:['Gili Meno']}
  };
  const params = new URLSearchParams(window.location.search);
  let active = availableCategories.includes(params.get('practice')) ? params.get('practice') : '';
  let place = Object.hasOwn(places, params.get('place')) ? params.get('place') : '';
  search.value = params.get('q') || '';
  if(placeSelect) placeSelect.value = place;
  const cats = ['All', ...availableCategories];
  function syncFilters(){
    filters.innerHTML = cats.map(c => '<button class="filter-btn '+((active === c || (!active && c === 'All'))?'active':'')+'" aria-pressed="'+String(active === c || (!active && c === 'All'))+'" type="button" data-filter="'+escapeHtml(c)+'">'+escapeHtml(c)+'</button>').join('');
  }
  function render(updateUrl=false){
    const q = search.value.trim().toLowerCase();
    const items = data.facilitators.filter(f => {
      const text = [f.name, f.region, f.location, f.description, ...f.categories, ...(f.offerings || []), places[f.area]?.name || ''].join(' ').toLowerCase();
      return (!q || text.includes(q)) && (!active || f.categories.includes(active)) && (!place || places[place].regions.includes(f.region));
    });
    const empty = '<div class="empty-state"><strong>No '+escapeHtml(active || 'matching')+' facilitators listed'+(place?' in '+escapeHtml(places[place].name):'')+' yet.</strong><p>Try another practice or explore the options elsewhere on Lombok and the Gili Islands.</p><a class="pill-link" href="/facilitators/'+(active?'?practice='+encodeURIComponent(active):'')+'">Explore '+escapeHtml(active || 'all facilitators')+' across the islands →</a></div>';
    if(place==='kuta')items.sort((a,b)=>Number(a.region!=='Kuta Lombok')-Number(b.region!=='Kuta Lombok'));
    grid.innerHTML = items.length ? items.map(f => facilitatorCard(f)).join('') : empty;
    count.textContent = items.length+' facilitator'+(items.length===1?'':'s')+' shown'+(place?' · '+places[place].name:' · Lombok & the Gili Islands');
    const pinned=items.filter(f=>f.lat&&f.lng);
    const toggle=$('[data-map-toggle]');
    if(toggle){
      const section=$('#directory-map');
      toggle.hidden=!pinned.length||!window.L;
      if(toggle.hidden)section.hidden=true;
      toggle.setAttribute('aria-expanded',String(!section.hidden));
      toggle.textContent=section.hidden?'Show map ('+pinned.length+')':'Hide map';
      $('[data-map-note]').textContent=items.length>pinned.length ? 'Showing confirmed locations only.' : '';
      if(!section.hidden)renderMap(pinned);
    }else renderMap(pinned);
    if(updateUrl){
      const next = new URLSearchParams();
      if(active) next.set('practice',active);
      if(place) next.set('place',place);
      if(search.value.trim()) next.set('q',search.value.trim());
      window.history.replaceState(null,'',window.location.pathname+(next.size?'?'+next.toString():''));
    }
  }
  filters.addEventListener('click',e=>{
    const button = e.target.closest('[data-filter]');
    if(!button) return;
    active = button.dataset.filter === 'All' ? '' : button.dataset.filter;
    syncFilters(); render(true); filters.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
  });
  search.addEventListener('input',()=>render(true));
  placeSelect?.addEventListener('change',()=>{place=placeSelect.value;render(true);});
  $('[data-map-toggle]')?.addEventListener('click',()=>{
    const section=$('#directory-map');
    section.hidden=!section.hidden;
    render();
  });
  syncFilters();render();
}

let map, layerGroup;
function renderMap(items){
  const el = $('#map');
  if(!el || !window.L) return;
  if(!map){
    map = L.map('map', { scrollWheelZoom:false }).setView([-8.65,116.18], 9);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{ attribution:'&copy; OpenStreetMap contributors' }).addTo(map);
    layerGroup = L.layerGroup().addTo(map);
    setTimeout(() => map.invalidateSize(), 100);
  }
  layerGroup.clearLayers();
  const bounds = [];
  items.forEach(f => {
    if(!f.lat || !f.lng) return;
    const marker = L.marker([f.lat, f.lng],{title:f.name,alt:f.name,keyboard:true}).addTo(layerGroup);
    marker.bindPopup('<strong>'+escapeHtml(f.name)+'</strong><br>'+escapeHtml(f.mapLabel||f.region)+'<br><a href="'+escapeHtml(f.url)+'">View profile</a>');
    bounds.push([f.lat, f.lng]);
  });
  map.invalidateSize({pan:false});
  if(bounds.length) map.fitBounds(bounds, { padding:[30,30],maxZoom:15 });
}

function initAgenda(){
  if(!$('[data-calendar-grid]')) return;
  const search = $('[data-event-search]');
  const filters = $('[data-event-filters]');
  const todayYMD = toYMD(new Date());
  const firstUpcoming = upcomingEvents(1)[0];
  let selected = firstUpcoming ? firstUpcoming.date : todayYMD;
  let view = parseLocalDate(selected);
  view = new Date(view.getFullYear(), view.getMonth(), 1);
  let active = '';
  const types = ['All', ...new Set(data.events.map(e => e.type))];
  filters.innerHTML = types.map(t => '<button class="filter-btn '+(t==='All'?'active':'')+'" type="button" data-event-filter="'+escapeHtml(t)+'">'+escapeHtml(t)+'</button>').join('');

  $('[data-prev-month]')?.addEventListener('click',()=>{ view = new Date(view.getFullYear(), view.getMonth()-1, 1); render(); });
  $('[data-next-month]')?.addEventListener('click',()=>{ view = new Date(view.getFullYear(), view.getMonth()+1, 1); render(); });
  search?.addEventListener('input', render);
  filters?.addEventListener('click', e => {
    const btn = e.target.closest('[data-event-filter]');
    if(!btn) return;
    active = btn.dataset.eventFilter === 'All' ? '' : btn.dataset.eventFilter;
    $$('.filter-btn', filters).forEach(b => b.classList.toggle('active', b===btn));
    render();
  });

  function filteredEvents(){
    const q = (search?.value || '').trim().toLowerCase();
    return data.events.filter(evt => {
      const f = data.facilitators.find(x => x.id === evt.facilitatorId);
      const text = [evt.title, evt.type, evt.location, evt.summary, f?.name || ''].join(' ').toLowerCase();
      return (!q || text.includes(q)) && (!active || evt.type === active);
    });
  }

  function startsOn(dateStr){ return filteredEvents().filter(evt => evt.date === dateStr); }

  function render(){
    $('[data-calendar-label]').textContent = view.toLocaleDateString('en-US', {month:'long', year:'numeric'});
    renderCalendar();
    renderSelected();
    renderMultiday();
  }

  function renderCalendar(){
    const grid = $('[data-calendar-grid]');
    const y = view.getFullYear(), m = view.getMonth();
    const first = new Date(y,m,1);
    const startWeekday = (first.getDay()+6)%7;
    const daysInMonth = new Date(y,m+1,0).getDate();
    const cells = [];
    const prevDays = new Date(y,m,0).getDate();
    for(let i=0;i<startWeekday;i++) cells.push({date:new Date(y,m-1,prevDays-startWeekday+i+1), muted:true});
    for(let d=1;d<=daysInMonth;d++) cells.push({date:new Date(y,m,d), muted:false});
    while(cells.length%7) cells.push({date:new Date(y,m+1,cells.length-(startWeekday+daysInMonth)+1), muted:true});
    const today = toYMD(new Date());
    grid.innerHTML = cells.map(cell => {
      const ymd = toYMD(cell.date);
      const count = startsOn(ymd).length;
      return '<button class="day-cell '+(cell.muted?'muted ':'')+(ymd===selected?'selected ':'')+(ymd===today?'today ':'')+'" type="button" data-date="'+ymd+'"><strong>'+cell.date.getDate()+'</strong><div class="dots">'+Array.from({length:Math.min(3,count)}).map(()=>'<span class="dot"></span>').join('')+'</div></button>';
    }).join('');
    grid.onclick = e => {
      const btn = e.target.closest('[data-date]');
      if(!btn) return;
      selected = btn.dataset.date;
      render();
    };
  }

  function renderSelected(){
    const evts = startsOn(selected).sort((a,b)=>a.date.localeCompare(b.date));
    $('[data-selected-day]').textContent = formatLongDate(parseLocalDate(selected));
    $('[data-selected-day-sub]').textContent = evts.length ? 'Events happening on this date. Click an event for details.' : 'No listed events for this date yet.';
    $('[data-events-list]').innerHTML = evts.map(eventCard).join('') || '<div class="empty-state">No events listed for this date yet. Check another day or send us an update.</div>';
    $$('[data-event-id]').forEach(btn => btn.addEventListener('click', () => openEvent(btn.dataset.eventId)));
  }

  function renderMultiday(){
    const box = $('[data-multiday-list]');
    if(!box) return;
    const items = filteredEvents().filter(e => e.endDate && eventEnd(e) >= todayYMD).sort((a,b)=>a.date.localeCompare(b.date));
    box.innerHTML = items.map(evt => '<button class="event-pill" type="button" data-event-id="'+evt.id+'"><div class="event-date">'+eventDateText(evt)+'</div><strong>'+escapeHtml(evt.title)+'</strong><span>'+escapeHtml(evt.location)+'</span></button>').join('') || '<div class="empty-state">No multi-day retreats or trainings match this filter.</div>';
    $$('[data-event-id]', box).forEach(btn => btn.addEventListener('click', () => openEvent(btn.dataset.eventId)));
  }

  render();
}

function openEvent(id){
  const evt = data.events.find(e => String(e.id) === String(id));
  if(!evt) return;
  const f = data.facilitators.find(x => x.id === evt.facilitatorId);
  const modal = $('[data-event-modal]');
  const img = $('[data-modal-image]');
  const copy = $('[data-modal-copy]');
  if(!modal || !img || !copy) return;
  img.style.backgroundImage = 'url("'+escapeHtml(f?.image || 'assets/images/general/holistic-tribe-lombok-hero.webp')+'")';
  copy.innerHTML = '<div class="event-date">'+eventDateText(evt)+' · '+escapeHtml(evt.type)+'</div><h2>'+escapeHtml(evt.title)+'</h2><p>'+escapeHtml(evt.summary || '')+'</p><div class="list"><div class="list-item"><span class="icon">✦</span><div><strong>Where</strong><br><span class="muted">'+escapeHtml(evt.location)+'</span></div></div><div class="list-item"><span class="icon">✦</span><div><strong>Time</strong><br><span class="muted">'+escapeHtml(evt.time || '')+'</span></div></div></div><div class="hero-actions compact">'+(evt.link?'<a class="primary-btn dark" href="'+escapeHtml(evt.link)+'" target="_blank" rel="noopener">Booking / more info</a>':'')+(f?'<a class="secondary-btn pale" href="'+escapeHtml(f.url)+'">Facilitator profile</a>':'')+'</div><p class="notice small">Please confirm the latest schedule, price and availability directly with the facilitator.</p>';
  modal.hidden = false;
}

function openFacilitator(id){
  const f = data.facilitators.find(item => String(item.id) === String(id));
  if(!f) return;
  const modal = $('[data-facilitator-modal]');
  const img = $('[data-facilitator-image]');
  const copy = $('[data-facilitator-copy]');
  if(!modal || !img || !copy) return;

  const websiteButton = f.website ? '<a class="secondary-btn pale" href="'+escapeHtml(f.website)+'" target="_blank" rel="noopener">Visit website</a>' : '';
  img.style.backgroundImage = f.image ? 'url("'+escapeHtml(f.image)+'")' : 'none';
  copy.innerHTML =
    '<div class="meta">'+escapeHtml(f.region)+'</div>'+
    '<h2>'+escapeHtml(f.name)+'</h2>'+
    '<p>'+escapeHtml(f.description || f.profileLead || '')+'</p>'+
    '<div class="chip-row facilitator-modal-chips">'+chips(f.categories)+'</div>'+
    (f.availabilityNote ? '<p class="notice small">'+escapeHtml(f.availabilityNote)+'</p>' : '')+
    '<div class="notice small">Facilitator and need something changed on this listing? Email hello@holistictribelombok.com.</div>'+
    '<div class="modal-actions">'+
      '<a class="primary-btn dark" href="'+escapeHtml(f.url)+'">Visit full profile</a>'+
      websiteButton+
    '</div>';
  modal.hidden = false;
}

function initModals(){
  const eventModal = $('[data-event-modal]');
  const facilitatorModal = $('[data-facilitator-modal]');

  $('[data-close-modal]')?.addEventListener('click',()=>{ if(eventModal) eventModal.hidden = true; });
  $('[data-close-facilitator-modal]')?.addEventListener('click',()=>{ if(facilitatorModal) facilitatorModal.hidden = true; });

  eventModal?.addEventListener('click', e => { if(e.target === eventModal) eventModal.hidden = true; });
  facilitatorModal?.addEventListener('click', e => { if(e.target === facilitatorModal) facilitatorModal.hidden = true; });

  document.addEventListener('click', e => {
    const target = e.target.closest('[data-open-facilitator]');
    if(!target) return;
    e.preventDefault();
    openFacilitator(target.dataset.openFacilitator);
  });

  document.addEventListener('keydown', e => {
    if((e.key === 'Enter' || e.key === ' ') && e.target.matches('.facilitator-card[data-open-facilitator]')){
      e.preventDefault();
      openFacilitator(e.target.dataset.openFacilitator);
    }
    if(e.key === 'Escape'){
      if(eventModal) eventModal.hidden = true;
      if(facilitatorModal) facilitatorModal.hidden = true;
    }
  });
}

function checkProgrammeLinks(){
  const links=$$('a.visit-secondary[href^="/agenda/?view=events"]');
  if(!links.length) return;
  const local=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Makassar',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  for(const a of links){
    const name=new URL(a.href).searchParams.get('q');
    const provider=data.facilitators.find(f=>f.name===name);
    if(provider && !data.events.some(event=>event.facilitatorId===provider.id && eventEnd(event)>=local)) a.remove();
  }
}
function init(page){
  initNav();
  checkProgrammeLinks();
  initModals();
  if(page === 'home'||page === 'island-home') initHome();
  if(page === 'facilitators') initFacilitators();
  if(page === 'agenda') initAgenda();
}

window.HolisticTribe = { init };
})();
