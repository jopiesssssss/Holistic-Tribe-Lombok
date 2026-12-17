(() => {
  const agenda = window.HTLAgendaLogic;
  const data = window.HTL_AGENDA;
  if (!agenda || !data) return;
  const items = document.getElementById('sample-items');
  const label = document.getElementById('sample-date');
  const example = items.cloneNode(true);

  function refresh() {
    // Keep an explicitly illustrative sample when there are no confirmed dates.
    const groups = agenda.programme(data, agenda.localNow());
    const day = groups.find(g => g.items.length >= 2) || groups.find(g => g.items.length);
    if (!day) {
      label.textContent = '';
      items.replaceChildren(...example.cloneNode(true).childNodes);
      return;
    }
    const first = day.items[0];
    const rest = day.items.slice(1);
    const second = rest.find(x => agenda.isEvent(x) !== agenda.isEvent(first)) || rest.at(-1);
    label.textContent = new Intl.DateTimeFormat('en-GB', {
      weekday:'short', day:'numeric', month:'short', timeZone:'Asia/Makassar'
    }).format(new Date(day.date+'T12:00:00+08:00'))+' · WITA';

    const rows = [first, second].filter(Boolean).map(item => {
      const row = document.createElement('a');
      row.className = 'entry';
      row.href = '/e/'+agenda.shareCode(item, day.date);
      const text = document.createElement('span');
      const title = document.createElement('strong');
      const place = document.createElement('small');
      const type = document.createElement('em');
      const arrow = document.createElement('span');
      title.textContent = (item.time ? item.time+' · ' : '') + item.title;
      place.textContent = item.location;
      type.textContent = (agenda.isEvent(item) ? '✨ ' : '') + agenda.activityLabel(item,day.date);
      arrow.className = 'arrow';
      arrow.setAttribute('aria-hidden','true');
      arrow.textContent = '→';
      text.append(title,place,type);
      row.append(text,arrow);
      return row;
    });
    items.replaceChildren(...rows);
  }
  refresh();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
})();
