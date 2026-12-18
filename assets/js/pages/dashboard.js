window.MJT.pages['dashboard'] = function () {
  const M = window.MJT;
  const { util: u, store, icon, charts } = M;
  const render = () => {
    const root = M.layout.init({ page: 'dashboard', title: 'Dashboard', subtitle: 'Ringkasan progres lamaran kerjamu.',
      action: { label: 'Tambah Lamaran', onClick: () => M.appForm.open(null, render) } });
    if (!root) return;
    const apps = store.apps.all();
    const count = k => apps.filter(a => a.status === k).length;
    const sent = apps.filter(a => a.status !== 'wishlist').length;
    const responded = apps.filter(a => ['interview', 'offer', 'rejected'].includes(a.status)).length;
    const rate = sent ? Math.round((responded / sent) * 100) : 0;
    const w = charts.weekly(apps, 8);
    const segs = charts.statusSegments(apps);
    const recent = apps.slice().sort((a, b) => b.appliedDate.localeCompare(a.appliedDate)).slice(0, 5);
    const rems = store.reminders.all().filter(r => u.daysUntil(r.date) >= 0).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4);

    const stat = (ico, val, label) => `<div class="card stat"><div class="ico">${icon(ico)}</div><div><b>${val}</b><span>${label}</span></div></div>`;
    root.innerHTML = `
      <div class="stats">
        ${stat('briefcase', apps.length, 'Total Lamaran')}
        ${stat('calendar', count('interview'), 'Interview')}
        ${stat('leaf', count('offer'), 'Offer')}
        ${stat('chart', rate + '%', 'Response Rate')}
      </div>
      <div class="grid-2">
        <div class="card"><div class="card-head"><h2>Aktivitas Lamaran</h2><span class="muted small">8 minggu terakhir</span></div>
          <div class="chart-line">${charts.line(w.values, w.labels)}</div></div>
        <div class="card"><div class="card-head"><h2>Status Lamaran</h2></div>
          <div class="donut-wrap">${charts.donut(segs, apps.length, 'Total')}${charts.legend(segs)}</div></div>
      </div>
      <div class="grid-2">
        <div class="card"><div class="card-head"><h2>Lamaran Terbaru</h2><a class="link" href="#/applications">Lihat semua</a></div>
          ${recent.length ? recent.map(a => `<a class="list-row" href="#/application-detail?id=${a.id}">${u.logo(a.company)}
            <div class="grow"><b>${u.esc(a.position)}</b><span class="muted small">${u.esc(a.company)} · ${u.fmtDate(a.appliedDate)}</span></div>${u.badge(a.status)}</a>`).join('')
            : '<div class="empty">Belum ada lamaran.</div>'}</div>
        <div class="card"><div class="card-head"><h2>Reminder Mendatang</h2><a class="link" href="#/calendar">Kalender</a></div>
          ${rems.length ? rems.map(r => `<div class="list-row"><div class="avatar" style="background:var(--primary-soft);color:var(--primary)">${icon('bell')}</div>
            <div class="grow"><b>${u.esc(r.title)}</b><span class="muted small">${u.fmtDate(r.date)} · ${u.relative(r.date)}</span></div></div>`).join('')
            : '<div class="empty">Tidak ada reminder.</div>'}</div>
      </div>`;
  };
  render();
};

