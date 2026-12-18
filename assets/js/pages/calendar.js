window.MJT.pages['calendar'] = function () {
  const M = window.MJT;
  const { util: u, store, icon } = M;
  const now = new Date();
  let year = now.getFullYear(), month = now.getMonth(), selected = u.today();

  function eventsByDate() {
    const map = {};
    const add = (date, ev) => { if (date) (map[date] = map[date] || []).push(ev); };
    store.apps.all().forEach(a => {
      add(a.interviewDate, { type: 'interview', text: `Interview ${a.company}`, appId: a.id });
      add(a.deadline, { type: 'deadline', text: `Deadline ${a.company}`, appId: a.id });
    });
    store.reminders.all().forEach(r => add(r.date, { type: 'reminder', text: r.title, remId: r.id, appId: r.appId }));
    return map;
  }

  function render() {
    const root = M.layout.init({ page: 'calendar', title: 'Calendar & Reminders', subtitle: 'Jadwal interview, deadline, dan pengingat.',
      action: { label: 'Tambah Reminder', onClick: () => M.reminderForm.open({ date: selected }, render) } });
    if (!root) return;
    const map = eventsByDate();
    const first = new Date(year, month, 1);
    const startDow = (first.getDay() + 6) % 7; // Monday first
    const cells = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(year, month, 1 - startDow + i);
      cells.push({ d, iso: u.iso(d), other: d.getMonth() !== month });
    }
    const title = first.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
    const dayEvents = map[selected] || [];
    const upcoming = Object.keys(map).filter(k => u.daysUntil(k) >= 0).sort().slice(0, 6)
      .flatMap(k => map[k].map(e => ({ date: k, e })));

    root.innerHTML = `<div class="grid-2">
      <div class="card">
        <div class="card-head"><h2 style="text-transform:capitalize">${title}</h2>
          <div class="cal-nav"><button class="btn btn-sm" id="today">Hari ini</button>
            <button class="btn-icon" id="prev">${icon('chevronL')}</button><button class="btn-icon" id="next">${icon('chevronR')}</button></div></div>
        <div class="cal-grid">${['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(d => `<div class="cal-dow">${d}</div>`).join('')}
          ${cells.map(c => `<div class="cal-day ${c.other ? 'other' : ''} ${c.iso === u.today() ? 'today' : ''} ${c.iso === selected ? 'selected' : ''}" data-date="${c.iso}">
            <span class="num">${c.d.getDate()}</span>
            ${(map[c.iso] || []).slice(0, 2).map(e => `<div class="ev ${e.type}">${u.esc(e.text)}</div>`).join('')}
            ${(map[c.iso] || []).length > 2 ? `<div class="muted small">+${map[c.iso].length - 2} lagi</div>` : ''}</div>`).join('')}
        </div></div>
      <div>
        <div class="card" style="margin-bottom:18px"><div class="card-head"><h2>${u.fmtDate(selected)}</h2><button class="link" id="add-day">+ Reminder</button></div>
          ${dayEvents.length ? dayEvents.map(e => `<div class="list-row"><span class="ev ${e.type}" style="margin:0">${e.type}</span>
            <div class="grow"><b>${u.esc(e.text)}</b></div>
            ${e.remId ? `<button class="btn-icon" data-rem="${e.remId}">${icon('trash')}</button>` : ''}</div>`).join('') : '<div class="empty">Tidak ada agenda.</div>'}</div>
        <div class="card"><div class="card-head"><h2>Akan Datang</h2></div>
          ${upcoming.length ? upcoming.map(x => `<div class="list-row"><span class="ev ${x.e.type}" style="margin:0">${x.e.type}</span>
            <div class="grow"><b>${u.esc(x.e.text)}</b><span class="muted small">${u.fmtDate(x.date)} · ${u.relative(x.date)}</span></div></div>`).join('') : '<div class="empty">Tidak ada agenda.</div>'}</div>
      </div></div>`;

    const $ = id => document.getElementById(id);
    $('prev').onclick = () => { if (--month < 0) { month = 11; year--; } render(); };
    $('next').onclick = () => { if (++month > 11) { month = 0; year++; } render(); };
    $('today').onclick = () => { year = now.getFullYear(); month = now.getMonth(); selected = u.today(); render(); };
    $('add-day').onclick = () => M.reminderForm.open({ date: selected }, render);
    root.querySelectorAll('.cal-day').forEach(c => c.onclick = () => { selected = c.dataset.date; render(); });
    root.querySelectorAll('[data-rem]').forEach(b => b.onclick = () => { store.reminders.remove(b.dataset.rem); render(); });
  }
  render();
};

