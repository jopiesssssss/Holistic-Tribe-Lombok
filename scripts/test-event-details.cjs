'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {resolve,venues,otherDates}=require('../assets/js/event.js');
const {cadence,detailUrl,programme,datedEvents,validSession}=require('../assets/js/agenda.js');
const {shareCode,sharedSession,dayText,shareWeek,shareParts,whatsappUrl}=require('../assets/js/agenda.js');
const data=require('../data/agenda.json');
const people=require('../data/facilitators.json');
const now={date:'2026-12-17',time:'19:30',day:4};
function check(item,day){
  assert.deepEqual(sharedSession(data,shareCode(item,day)),{item,date:day});
  const u=new URL(detailUrl(item,day),'https://www.holistictribelombok.com/');
  assert.equal(u.pathname,'/agenda/event/');
  assert.equal(resolve(data,u.searchParams.get('id'),u.searchParams.get('date')),item);
  const f=people.find(f=>f.id===item.facilitatorId&&f.publicationStatus==='published');
  assert(f&&f.url.startsWith('/facilitators/'),item.title);
  assert(fs.existsSync(new URL('..'+f.url+'index.html','file://'+__filename)),f.url);
  assert(/^https:\/\//.test(f.website),f.name);
  assert(/^https:\/\//.test(item.link),item.title);
  for(const v of [].concat(venues[item.location])){
    assert(v&&v.point.length===2&&v.point[0]<-8&&v.point[1]>115,item.location);
  }
  for(const x of otherDates(data,item,day,now)){
    assert(validSession(x.entry,x.date));
    assert(x.entry.id!==item.id||x.date!==day);
    assert.equal(x.entry.facilitatorId,item.facilitatorId);
    assert.equal(x.entry.location,item.location);
  }
}
let count=0;
for(const item of data.weekly){
  const start=item.validFrom||item.checkedAt;
  let found=0;
  for(let d=start;d<=item.validUntil;d=new Date(Date.parse(d)+86400000).toISOString().slice(0,10)){
    if(validSession(item,d)){check(item,d);found++;count++}
  }
  assert(found,item.id);
}
for(const item of data.events)check(item,item.date);
const selected=programme(data,now)[1];
const first=selected.items.find(x=>x.title==='Community Reformer');
assert.equal(cadence(first,selected.date),'class');
assert.equal(venues[first.location].point[0],-8.5964107);
assert.equal(resolve(data,first.id,'2026-12-25'),null);
assert.equal(resolve(data,first.id,'2026-13-40'),null);
assert.equal(resolve(data,'unknown',selected.date),null);
assert.equal(cadence(selected.items.find(x=>x.id==='ola-friday-spicy'),selected.date),'weekly');
assert.equal(cadence(data.events.find(x=>x.type==='Retreat'),'2027-01-01'),'event');
assert.equal(otherDates(data,first,selected.date,now)[0].date,'2026-12-20');
const dated=datedEvents(data,now);
assert.equal(dated.length,new Set(dated.map(d=>detailUrl(d))).size);
assert(dated.every(d=>resolve(data,d.id,d.date)));
console.log(count,'class occurrences,',data.events.length,'events and all linked venues and profiles passed.');
assert.equal(sharedSession(data,'261218-unknown'),null);
assert.equal(sharedSession(data,shareCode(first,'2026-12-25')),null);
assert.equal(sharedSession({...data,weekly:[first,first]},shareCode(first,selected.date)),null);
const edition=shareWeek(data,{date:selected.date,day:5,time:'06:00'});
assert.deepEqual(edition[0].items,selected.items);
assert(!shareWeek(data,{date:selected.date,day:5,time:'08:15'})[0].items.includes(first));
for(const group of edition){
  const text=dayText(group);
  const links=s=>s.match(/https:\/\/www\.holistictribelombok\.com\/e\/[^\s]+/g)||[];
  assert.deepEqual(links(text),group.items.map(x=>'https://www.holistictribelombok.com/e/'+shareCode(x,group.date)));
  const parts=shareParts(group);
  if(parts.length)assert.deepEqual(parts.flatMap(links),links(text));
  for(const part of parts)assert(whatsappUrl(part).length<=1950);
}
assert(dayText(selected).includes('_Weekly class_')&&dayText(selected).includes('_Class by date_')&&dayText(selected).includes('✨ _Workshop_'));
console.log('WhatsApp links, local edition time and complete message parts passed.');
