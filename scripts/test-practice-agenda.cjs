const assert=require('node:assert/strict');
const fs=require('node:fs');
const logic=require('../assets/js/agenda.js');
const {selectListings}=require('../assets/js/guides.js');
const data=JSON.parse(fs.readFileSync(new URL('../data/agenda.json','file://'+__filename)));
const now={date:'2026-11-17',time:'22:00',day:2};
assert.deepEqual(logic.localNow(new Date('2026-11-17T17:30:00Z')),{date:'2026-11-18',time:'01:30',day:3},'Lombok day must advance ahead of UTC');
const breath=selectListings(data,'Breathwork',now,logic);
assert(breath.events.some(x=>x.id==='zora-breathwork-20261118'),'A Workshop must appear on the Breathwork guide');
assert(!breath.events.some(x=>x.id==='zora-brunch-20261121'),'Yoga brunch must not be presented as breathwork');
assert(!selectListings(data,'Meditation',now,logic).events.some(x=>x.id.startsWith('mana-mini-')),'Do not infer a programme component from a provider category');
assert(selectListings(data,'Sound healing',now,logic).weekly.some(x=>x.id==='flowers-sound'),'Include the explicitly tagged sound session');
const later={date:'2026-11-23',time:'10:00',day:1};
assert.equal(selectListings(data,'Sound healing',later,logic).weekly.length,0,'Remove expired weekly source times');
assert(!selectListings(data,'Breathwork',later,logic).events.some(x=>x.id==='zora-breathwork-20261118'),'Remove past workshops');
assert(selectListings(data,'Retreats',later,logic).events.some(x=>x.id==='xanadu-2026-11-21'),'Keep an ongoing multi-day retreat');
assert(!selectListings(data,'Retreats',{date:'2026-11-29',time:'01:00'},logic).events.some(x=>x.id==='xanadu-2026-11-21'),'Remove completed multi-day retreats');
assert(!logic.isUpcoming({date:'2026-11-17',endTime:'18:00'},now),'Remove today’s event after its end time');
assert.equal(selectListings(data,'Massage',now,logic).events.length,0,'Do not invent massage events from other provider services');
assert.equal(selectListings(data,'Reiki',now,logic).weekly.length,0,'Do not invent weekly Reiki times');
assert(logic.matchesPractice({type:'Yoga'},'Yoga'),'Legacy type remains a fallback');
assert(!logic.matchesPractice({type:'Workshop',practices:['Breathwork']},'Yoga'));
console.log('14 agenda checks passed: practice tags, WITA, expiry, ongoing retreats and honest empty states.');
const dec={date:'2026-12-17',day:4,time:'19:30'};
const next=(when,selection='all')=>logic.upcomingWeek(data.weekly,when,selection).flatMap(g=>g.items);
assert.equal(next(dec,'today').length,0);
assert.equal(next(dec,'tomorrow').length,24);
assert.equal(next(dec,'tomorrow').filter(x=>x.type==='Pilates'&&x.facilitatorId===18).length,1);
assert(next(dec,'tomorrow').some(x=>x.facilitatorId===19));
assert.equal(next({date:'2026-12-21',day:1,time:'00:00'}).filter(x=>[8,18].includes(x.facilitatorId)).length,0);
assert.equal(next({date:'2027-01-17',day:0,time:'00:00'}).length,0);
assert.equal(next({date:'2026-12-18',day:5,time:'08:01'},'today').some(x=>x.time<='08:01'),false);
assert.equal(data.events.filter(x=>logic.isUpcoming(x,dec)).length,45);
assert.equal(data.events.filter(x=>logic.withinRange(x,'2027-01-13','2027-03-09')).length,13);
assert.equal(new Set([...data.weekly,...data.events].map(x=>x.id)).size,data.weekly.length+data.events.length);
console.log('10 rolling calendar checks passed.');

const week=logic.programme(data,dec);
assert.deepEqual(week.map(day=>day.items.length),[0,25,27,23,23,20,15]);
assert(week[1].items.some(x=>x.title==='Flowing Chakras'));
assert(week[3].items.some(x=>x.title==='Usui Reiki Level 1'));
assert.equal(week[3].items.some(x=>x.title==='Yoga Immersion Week'),false,'Show the start only');
assert.equal(week[1].items.filter(x=>x.facilitatorId===28).length,8);
assert(logic.dayText(week[1]).includes('Friday, December 18, 2026'));
assert(!logic.dayText(week[1]).includes('Yoga & Brunch'));
assert.equal(logic.programme(data,{date:'2026-12-31',time:'23:55',day:4})[1].date,'2027-01-01');
assert.equal(logic.programme(data,{date:'2026-12-18',day:5,time:'10:00'})[0].items.some(x=>x.time && x.time<='10:00'),false);
for (const day of week) assert.equal(new Set(day.items.map(x=>[x.title,x.location,x.time].join('|'))).size,day.items.length);
console.log('Weekly overview, one-off events, daily sharing and year boundary passed.');

const anema = data.weekly.find(x=>x.id==='anema-morning-yoga');
assert.deepEqual(week.map(day=>day.items.includes(anema)),[false,true,false,false,true,true,true]);
assert(logic.shareWeek(data,{date:'2026-12-18',day:5,time:'06:00'})[0].items.includes(anema));
assert(!logic.validSession(anema,'2027-01-18'));
assert.equal(anema.area,'north');

const holiday = data.weekly.filter(x=>x.facilitatorId===44);
assert.equal(holiday.length,1);
assert.deepEqual(holiday[0].days,[2]);
assert.deepEqual(week.map(day=>day.items.includes(holiday[0])),[false,false,false,false,false,true,false]);
assert.equal(holiday[0].time,'17:00');
assert.equal(holiday[0].endTime,'18:00');
assert(!logic.validSession(holiday[0],'2026-12-25'));
assert.equal(peopleWithPins().size,21);
function peopleWithPins(){
  const group=require('../data/facilitators.json').filter(f=>f.id>=44&&f.id<=64);
  for(const entry of group){
    assert(entry.publicationStatus==='published' && entry.review.sources.length>=2);
    assert(entry.lat < -8 && entry.lng>115 && entry.links.map && entry.links.email);
    assert(fs.existsSync(new URL('..'+entry.url+'index.html','file://'+__filename)));
  }
  return new Set(group.map(x=>x.lat+','+x.lng));
}
