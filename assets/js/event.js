(function(){
  'use strict';
  const logic=typeof module==='object'?require('./agenda.js'):window.HTLAgendaLogic;
  // Match the venue of the occurrence, never assume that the host's default pin applies.
  const ashtari={name:'Ashtari Yoga & Retreat',address:'Ashtari Estate, Road to Mawun, Prabu, Kuta',point:[-8.8828506,116.2644069]};
  const zora={name:'Zora Yoga',address:'Upstairs at Kenza, Jl. Raya Kuta No. 5, Kuta',point:[-8.8912876,116.2766751]};
  const venues={
    "Holiday Resort Lombok, Mangsit":{"name": "Holiday Resort Lombok", "address": "Jl. Raya Senggigi, Mangsit, West Lombok 83355", "point": [-8.4748126, 116.0383088], "map": "https://www.google.com/maps/search/?api=1&query=Holiday+Resort+Lombok%2C+Jl.+Raya+Senggigi%2C+Mangsit%2C+West+Lombok+83355%2C+Indonesia"},
    'Anema Resort, Sire Beach':{name:'Anema Wellness & Resort Gili Lombok',address:'Jl. Pantai Sira, Sigar Penjalin, Tanjung, North Lombok 83352',point:[-8.368766,116.114601],map:'https://www.google.com/maps/search/?api=1&query=Anema+Wellness+%26+Resort+Gili+Lombok%2C+Sigar+Penjalin'},
    'Namaha Yoga & Pilates by Indra, Mataram':{name:'Namaha Yoga & Pilates by Indra',address:'Jl. Ayodya Gading No. 3, Pagesangan Timur, Mataram',point:[-8.5964107,116.1121312]},
    'Flowers & Fire Yoga Garden, Gili Air':{name:'Flowers & Fire Yoga Garden',address:'Jl. Mojo, Gili Air',point:[-8.3598691,116.0837415],map:'https://maps.app.goo.gl/WtP6xgwXLHemonoi7'},
    'Flowers & Fire Seaside Yoga, Gili Air':{name:'Flowers & Fire Seaside Yoga',address:'North coast, Gili Air',point:[-8.3523929,116.0864652],map:'https://maps.app.goo.gl/GTEaDvq6yhZUd9Nd9'},
    'Ola Ola Lombok, Selong Belanak':{name:'Ola Ola Lombok',address:'Jalan Selong Belanak Kute, Selong Belanak',point:[-8.8720384,116.1681149]},
    'H2O Yoga & Meditation, Gili Air':{name:'H2O Yoga & Meditation Center',address:'Gili Air, North Lombok',point:[-8.3577437,116.0844434]},
    'Ikara Yoga, Kuta Lombok':{name:'Ikara Yoga',address:'Kuta, South Lombok',point:[-8.8684079,116.2800853]},
    'Amber Lombok Beach Resort, Torok Beach':{name:'Amber Lombok Beach Resort',address:'Pantai Torok, Montong Ajan, Central Lombok',point:[-8.8651602,116.1247906]},
    'Mana Yoga Retreat, Kuta Lombok':{name:'Mana Yoga Retreat',address:'Kuta, South Lombok',point:[-8.8874265,116.2725171]},
    'Ekas Surf Resort, Ekas Bay':{name:'Ekas Surf Resort',address:'Ekas Bay, East Lombok',point:[-8.9029681,116.451125]},
    'Zora Yoga Shala, Kuta Lombok':zora,
    'Zora Yoga, Kuta Lombok':zora,
    'Kenza’s Garden, Kuta Lombok':{name:'Kenza’s Garden',address:'Jl. Raya Kuta No. 5B, Kuta',point:[-8.8912168,116.2768818]},
    'Ashtari, Kuta Lombok':ashtari,
    'Ashtari Yoga & Retreat, Kuta Lombok':ashtari,
    'Ashtari Yoga, Kuta Lombok':ashtari,
    'Puri Rinjani and Ashtari, Kuta':[{name:'Puri Rinjani Bungalows',address:'Kuta Beach, South Lombok',point:[-8.8939228,116.2847027]},ashtari],
    'Xanadu Village, Kuta':{name:'Xanadu Surf & Yoga Village',address:'Kuta, South Lombok',point:[-8.8885624,116.2757582]},
    'Xanadu Boutique Retreat, Kuta Lombok':{name:'Xanadu Surf & Yoga Boutique Retreat',address:'Kuta hills, South Lombok',point:[-8.8694998,116.2703046]},
    'Segara Lombok, Selong Belanak':{name:'Segara Lombok',address:'Serangan Beach, Selong Belanak',point:[-8.8682144,116.1401408],map:'https://maps.app.goo.gl/5XZTUx1CoKN3Ku7dA'},
    'Anima Eco Lodge, Mawun Bay':{name:'Anima Eco Lodge',address:'Jl. Mawun, Tumpak, South Lombok',point:[-8.8928087,116.2168292]},
    'Gili Air Lagoon Resort':{name:'Gili Air Lagoon Resort',address:'Gili Air, North Lombok',point:[-8.363726,116.085859]},
    'Shanti Holistic Wellness, Kuta':{name:'Kuta, South Lombok',area:true,point:[-8.8878962,116.283812],address:'Area only. Confirm the meeting point with Shanti before travelling.'},
    'Gili Air':{name:'Gili Air',area:true,point:[-8.3590452,116.0812832],address:'Island overview. Ask the host for the villa address before travelling.'}
  };
  function resolve(data,id,date){
    const item=data.weekly.find(x=>x.id===id)||data.events.find(x=>x.id===id);
    return item && logic.validSession(item,date)?item:null;
  }
  function otherDates(data,current,date,now){
    const matches=x=>x.facilitatorId===current.facilitatorId&&x.title===current.title&&x.location===current.location;
    const dates=[];
    for(const entry of (current.date?data.events:data.weekly).filter(matches)){
      if(entry.date){
        if(logic.isUpcoming(entry,now))dates.push({entry,date:entry.date});
      }else{
        const start=entry.validFrom>now.date?entry.validFrom:now.date;
        for(let i=0;i<42;i++){
          const day=new Date(Date.parse(start+'T12:00:00Z')+86400000*i).toISOString().slice(0,10);
          if(entry.validUntil && day>entry.validUntil)break;
          if(day===now.date&&entry.time<=now.time)continue;
          if(logic.validSession(entry,day))dates.push({entry,date:day});
        }
      }
    }
    return dates.filter(x=>x.entry.id!==current.id||x.date!==date)
      .sort((a,b)=>a.date.localeCompare(b.date)||(a.entry.time||'').localeCompare(b.entry.time||''));
  }
  if(typeof module==='object')module.exports={resolve,otherDates,venues};
  if(typeof document==='undefined')return;
  const data=window.HTL_AGENDA;
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const params=new URLSearchParams(location.search);
  const target=document.getElementById('event-content');
  const shared=/^\/e\/([^/]+)\/?$/.exec(location.pathname);
  const {date,item} = shared ? (logic.sharedSession(data,shared[1])||{}) :
    {date:params.get('date'),item:resolve(data,params.get('id'),params.get('date'))};
  const back=document.getElementById('return-agenda');
  if(document.referrer){
    const ref=new URL(document.referrer);
    if(ref.origin===location.origin&&ref.pathname==='/agenda/')back.href=ref.pathname+ref.search;
  }
  if(!item){
    target.innerHTML='<section class="event-missing"><h1>This date is unavailable</h1><p>This activity may have changed. Check the latest programme for other dates.</p><a class="island-button" href="/agenda/">See the agenda →</a></section>';
    return;
  }
  const f=window.HTL_DATA.facilitators.find(x=>x.id===item.facilitatorId&&x.publicationStatus==='published');
  const now=logic.localNow(), end=item.endDate||date, multi=end>date;
  const frequency=logic.cadence(item,date);
  const label=item.type;
  const ended=end<now.date || end===now.date&&item.endTime&&now.time>=item.endTime;
  const underway=!ended&&(date<now.date||date===now.date&&item.time&&item.time<=now.time);
  const days=Math.round((Date.parse(end)-Date.parse(date))/86400000)+1;
  const fmt=(d,full=true)=>new Intl.DateTimeFormat('en-GB',{weekday:full?'long':'short',day:'numeric',month:full?'long':'short',year:'numeric',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'));
  const time=x=>x.time?x.time+(x.endTime?' – '+x.endTime:'')+' WITA':'';
  const dayNames=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const dateLabel=multi?fmt(date,false)+' – '+fmt(end,false):fmt(date);
  const repeat=frequency==='weekly'?'Every '+new Intl.ListFormat('en-GB').format(item.days.map(d=>dayNames[d]))+(item.validUntil?(item.reviewSchedule?'. Schedule review due ':'. Schedule confirmed through ')+fmt(item.validUntil,false)+'.':'.'):'';
  const venue=venues[item.location];
  const places=venue?[].concat(venue):[{name:item.location,address:'Ask the host for the exact meeting point.',area:true}];
  const intro={
    'Community Reformer':'A group Pilates class at Namaha in Mataram. You’ll use a reformer, a sliding carriage with adjustable springs. Check the class level and reserve a machine with the studio.',
    'Spicy Vinyasa':'A flowing yoga practice at Ola Ola in Selong Belanak. Check the pace and level with the studio before joining.',
    'Sunrise Power Vinyasa':'An early flow at the Seaside Yoga studio on Gili Air. Head to the waterfront studio for this class.',
    'Morning Flow':'Start the day with a flowing yoga class at Ola Ola in Selong Belanak.'
  };
  const notes={
    1:'Allow time for the journey up the hill from Kuta. Arrive at least ten minutes before class.',
    5:'Ask Ikara which Ashtanga session suits your experience before you arrive.',
    8:'Flowers & Fire has two studios on Gili Air. Check the location on this page before setting out.',
    9:'Check the live timetable for the teacher, class level and availability before you go.',
    18:'Look for the studio upstairs in the garden at Kenza in central Kuta.',
    19:'Arrive ten minutes early or reserve your place with Ola Ola.',
    28:'Check the teaching language and availability for a single visit with the studio.',
    29:'Reserve a mat before travelling to Torok Beach, especially if you’re staying elsewhere.'
  };
  const specific=(item.facilitatorId===28&&item.title==='Community Reformer')||item.facilitatorId===19||(item.facilitatorId===8&&item.location.includes('Seaside'));
  const ola=item.facilitatorId===19 && ['Morning Flow','Spicy Vinyasa','Yin Yang Yoga','Mat Pilates'].includes(item.title);
  const zoraClass=item.facilitatorId===18&&!item.date&&item.type==='Yoga'&&item.location.startsWith('Zora Yoga');
  const anema=item.id==='anema-morning-yoga';
  const beach=item.title==='Public Yoga by the Sea';
  const summary=item.summary||'';
  const price=item.price || (ola?'IDR 130,000 per class · IDR 100,000 for overnight guests, Indonesians and KITAS holders':zoraClass?'IDR 150,000 drop-in':anema?'US$25 per person per hour':summary.match(/IDR [\d,]+/)?.[0]);
  const level=item.level || (beach||(zoraClass&&['Hatha Yoga','Morning Yoga','Slow Flow'].includes(item.title))||item.title==='All Level Reformer'?'All levels':item.title==='Beginner Yoga'?'Beginner':'');
  const descriptions={
    'Yin Yang Yoga':'Move through an active sequence before settling into slower, longer holds. The two parts give you time to explore both movement and stillness.',
    'Mat Pilates':'Work on core strength and stability with controlled movements on the mat.',
    'Hatha Yoga':'Hatha classes typically combine individual postures with attention to the breath. The pace varies by teacher.',
    'Reformer Flow':'In this Pilates class, a moving carriage and adjustable springs provide resistance as you move between exercises.',
    'Beginner Yoga':'Explore foundational yoga poses and how to coordinate movement with your breathing.',
    'Vinyasa Yoga':'Vinyasa connects poses in a flowing sequence, using the breath to set the rhythm.'
  };
  const clean=summary.replace('A mat, towel, water and fresh juice are included. ','').replace('The rate is US$25 per person per hour. ','').replace('Zora lists IDR 250,000. ','').replace('A mat is included in the IDR 50,000 fee.','A mat is included.');
  const styles=[
    [/yin yang/i,'Yin Yang classes usually pair an active flow with quieter, sustained poses.'],
    [/yin\b/i,'Yin yoga typically uses supported poses held for several minutes. Expect a slower pace than a flow class.'],
    [/slow flow/i,'Slow flow links postures at an unhurried pace, with time to explore each transition.'],
    [/vinyasa/i,'Vinyasa links movement to breath. Expect a sequence of poses that varies with the teacher.'],
    [/ashtanga/i,'Ashtanga follows a structured sequence of postures. Ask the teacher which part of the series is suitable for you.'],
    [/hatha/i,descriptions['Hatha Yoga']],
    [/reformer/i,descriptions['Reformer Flow']],
    [/mat pilates|pilates mat/i,descriptions['Mat Pilates']],
    [/sound bath/i,'A sound bath is a listening practice. You usually rest while the facilitator plays resonant instruments.'],
    [/aqua yoga/i,'Aqua yoga takes familiar yoga movements into the water, using buoyancy for support.'],
    [/ecstatic dance/i,'Ecstatic dance invites you to move freely to music without following set choreography.'],
    [/acro yoga/i,'Acro yoga explores balance and communication through partner poses. Ask the studio whether you need to bring a partner.']
  ];
  const about=item.description||clean||(specific&&intro[item.title])||descriptions[item.title]||styles.find(([re])=>re.test(item.title))?.[1]||'';
  const note=(!summary&&notes[item.facilitatorId])||(!about?'Confirm availability and the meeting point with the facilitator before travelling.':'');
  const mins=t=>Number(t.slice(0,2))*60+Number(t.slice(3));
  const duration=item.time&&item.endTime?mins(item.endTime)-mins(item.time):0;
  const facts=[['Duration',duration>0?duration+' min'+(multi?' per session':''):item.duration],['Price',price],['Experience',level],['What to bring',item.bring||(zoraClass?'Comfortable clothes':'')],['Included',zoraClass?'Mat, props and drinking water':anema?'Mat, towel, water and fresh juice':'']];
  const practical=facts.filter(([,v])=>v).map(([k,v])=>'<div style="margin:12px 0"><dt class="event-kicker">'+k+'</dt><dd style="margin:3px 0">'+esc(v)+'</dd></div>').join('');
  function calendar(){
    const stamp=d=>d.replaceAll('-','');
    const utc=d=>d.toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
    const timed=(d,t)=>utc(new Date(d+'T'+t+':00+08:00'));
    const safe=v=>String(v).replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/([,;])/g,'\\$1');
    const url=location.origin+logic.detailUrl(item,date);
    const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Holistic Tribe Lombok//Agenda//EN','BEGIN:VEVENT','UID:'+logic.shareCode(item,date)+'@holistictribelombok.com','DTSTAMP:'+utc(new Date())];
    if(item.time&&!multi){
      lines.push('DTSTART:'+timed(date,item.time));
      if(duration>0)lines.push('DTEND:'+timed(date,item.endTime));
    }else{
      lines.push('DTSTART;VALUE=DATE:'+stamp(date),'DTEND;VALUE=DATE:'+stamp(new Date(Date.parse(end)+86400000).toISOString().slice(0,10)));
    }
    lines.push('SUMMARY:'+safe(item.title),'LOCATION:'+safe(item.location),'DESCRIPTION:'+safe((item.time?time(item)+' · ':'')+url),'URL:'+url,'END:VEVENT','END:VCALENDAR');
    const fold=line=>{
      let n=0,out='';
      for(const c of line){
        const bytes=new TextEncoder().encode(c).length;
        if(n+bytes>75){out+='\r\n ';n=1}
        out+=c;n+=bytes;
      }
      return out;
    };
    return 'data:text/calendar;charset=utf-8,'+encodeURIComponent(lines.map(fold).join('\r\n')+'\r\n');
  }
  const upcoming=otherDates(data,item,date,now);
  const external=(url,text,cls='event-external')=>'<a class="'+cls+'" href="'+esc(url)+'" target="_blank" rel="noopener">'+esc(text)+' ↗</a>';
  const booking=ended?'Check current availability':item.date?'Programme & booking':'Timetable & booking';
  document.title=item.title+' · '+dateLabel+' | Holistic Tribe Lombok';
  const when=multi?days+' days'+(item.time?' · '+time(item):''):time(item)||'Confirm the time with the host';
  target.innerHTML=`
    <header class="event-banner ${logic.isEvent(item)?'event-special':''}">
      <div class="event-labels"><span>${esc(label)}</span>${ended?'<strong>Past date</strong>':underway?'<strong>Started</strong>':''}</div>
      <h1>${esc(item.title)}</h1>
      <p>${f?'With <a href="'+esc(f.url)+'">'+esc(f.name)+'</a> · ':''}${esc(item.location.split(', ').at(-1))}</p>
    </header>
    <div class="event-when">
      <div><span class="event-kicker">Date</span><strong>${dateLabel}</strong></div>
      <div><span class="event-kicker">${multi?'Duration':'Lombok time'}</span><strong>${when}</strong></div>
      ${external(item.link,booking,'island-button')}
    </div>
    <div class="event-columns">
      <section class="event-info"><h2>${about?'About this '+(logic.isEvent(item)?'event':'class'):'Before you go'}</h2>
      ${about?'<p>'+esc(about)+'</p>':''}
      ${practical?'<dl>'+practical+'</dl>':''}
      ${note?'<p>'+esc(note)+'</p>':''}
      ${!ended?'<p><a class="event-external" download="holistic-tribe-'+date+'.ics" href="'+calendar()+'">Add to calendar ↓</a></p>':''}
      ${anema&&!ended?external('https://wa.me/628113896669?text='+encodeURIComponent('Hi Anema, can I reserve a place for '+item.title+' on '+fmt(date)+'?'),'Contact Anema on WhatsApp'):''}
      ${repeat?'<p class="repeat-note">'+esc(repeat)+'</p>':''}
      ${f?`<div class="event-host"><span class="event-kicker">Facilitator</span><h3>${esc(f.name)}</h3>
      <div><a href="${esc(f.url)}" class="host-profile">View Holistic Tribe profile →</a>${external(f.website||item.link,'Official website')}</div></div>`:''}
      <small>Checked ${fmt(item.checkedAt,false)} · Confirm availability with the host.</small></section>
      <section class="event-place"><h2>Location</h2>
      ${places.length>1?'<p>Two venues. Confirm where to meet before you go.</p><div class="place-options">'+places.map((v,i)=>'<button data-venue="'+i+'" type="button">'+esc(v.name)+'</button>').join('')+'</div>':''}
      <div id="venue-map" aria-live="polite"></div></section>
    </div>
    ${upcoming.length?`<section class="more-dates"><h2>Other dates</h2><div>${upcoming.map(x=>`<a href="${esc(logic.detailUrl(x.entry,x.date))}"><strong>${fmt(x.date,false)}</strong><span>${x.entry.endDate&&x.entry.endDate>x.date?'Until '+fmt(x.entry.endDate,false):time(x.entry)} →</span></a>`).join('')}</div></section>`:''}`;
  function showVenue(i){
    const v=places[i];
    let map='';
    const directions=v.map||'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(v.point&&!v.area?v.point.join(','):v.name+', Lombok, Indonesia');
    if(v.point){
      const coords=v.point.join(',');
      const query=v.area?'ll='+coords+'&z=13':'q='+coords+'&z=16';
      const src='https://www.google.com/maps?'+query+'&output=embed';
      map='<iframe title="'+esc((v.area?'Area map of ':'Map of ')+v.name)+'" src="'+esc(src)+'" loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe>';
    }
    document.getElementById('venue-map').innerHTML='<strong>'+esc(v.name)+'</strong><p>'+esc(v.address)+'</p>'+map+external(directions,v.area?'View area in Google Maps':'Get directions in Google Maps');
    document.querySelectorAll('[data-venue]').forEach((el,n)=>el.setAttribute('aria-pressed',String(n===i)));
  }
  showVenue(0);
  document.querySelectorAll('[data-venue]').forEach((el,i)=>el.onclick=()=>showVenue(i));
  const copy=document.getElementById('share-event');
  const whatsapp=document.getElementById('whatsapp-event');
  whatsapp.href=logic.whatsappUrl(fmt(date)+' · WITA\n'+logic.activityText(item,date));
  whatsapp.hidden=false;
  copy.hidden=false;
  copy.onclick=async()=>{
    const link=location.origin+logic.detailUrl(item,date);
    try{await navigator.clipboard.writeText(link);copy.textContent='Link copied';setTimeout(()=>{copy.textContent='Copy link'},2300)}
    catch{window.prompt('Copy the link to this activity',link)}
  };
})();
