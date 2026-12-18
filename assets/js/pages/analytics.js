window.MJT.pages['analytics'] = function () {
  const M = window.MJT;
  const { util: u, store, icon, charts } = M;
  const root = M.layout.init({ page: 'analytics', title: 'Analytics', subtitle: 'Pahami performa pencarian kerjamu.' });
  if (!root) return;
  const apps = store.apps.all();
  const sent = apps.filter(a => a.status !== 'wishlist');
  const pct = (n, d) => d ? Math.round((n / d) * 100) : 0;
  const interviewed = apps.filter(a => ['interview', 'offer'].includes(a.status)).length;
  const offers = apps.filter(a => a.status === 'offer').length;
  const w = charts.weekly(apps, 10);
  const segs = charts.statusSegments(apps);

  const group = key => {
    const m = {}; sent.forEach(a => { const k = a[key] || 'Lainnya'; m[k] = (m[k] || 0) + 1; });
    return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 5);
  };
  const bars = (entries, total) => entries.length ? entries.map(([k, v]) => `<div class="bar-row"><div class="meta"><span>${u.esc(k)}</span><b>${v}</b></div>
    <div class="bar"><div style="width:${pct(v, total)}%"></div></div></div>`).join('') : '<div class="empty">Belum ada data.</div>';

  const stat = (ico, val, label) => `<div class="card stat"><div class="ico">${icon(ico)}</div><div><b>${val}</b><span>${label}</span></div></div>`;
  const funnel = [['Terkirim', sent.length], ['Interview', interviewed], ['Offer', offers]];

  root.innerHTML = `
    <div class="stats">
      ${stat('briefcase', sent.length, 'Lamaran Terkirim')}
      ${stat('calendar', pct(interviewed, sent.length) + '%', 'Interview Rate')}
      ${stat('leaf', pct(offers, sent.length) + '%', 'Offer Rate')}
      ${stat('chart', pct(apps.filter(a => a.status === 'rejected').length, sent.length) + '%', 'Rejection Rate')}
    </div>
    <div class="grid-2">
      <div class="card"><div class="card-head"><h2>Lamaran per Minggu</h2><span class="muted small">10 minggu terakhir</span></div>
        <div class="chart-line">${charts.line(w.values, w.labels)}</div></div>
      <div class="card"><div class="card-head"><h2>Distribusi Status</h2></div>
        <div class="donut-wrap">${charts.donut(segs, apps.length, 'Total')}${charts.legend(segs)}</div></div>
    </div>
    <div class="grid-eq">
      <div class="card"><div class="card-head"><h2>Funnel</h2></div>
        ${funnel.map(([k, v]) => `<div class="bar-row"><div class="meta"><span>${k}</span><b>${v}</b></div><div class="bar"><div style="width:${pct(v, sent.length)}%"></div></div></div>`).join('')}</div>
      <div class="card"><div class="card-head"><h2>Sumber Terbaik</h2></div>${bars(group('source'), sent.length)}</div>
    </div>
    <div class="grid-eq">
      <div class="card"><div class="card-head"><h2>Tipe Pekerjaan</h2></div>${bars(group('type'), sent.length)}</div>
      <div class="card"><div class="card-head"><h2>Insight</h2></div>
        <ul>
          <li class="list-row">💡 <span>Kamu mengirim rata-rata <b>${(sent.length / 10).toFixed(1)}</b> lamaran per minggu.</span></li>
          <li class="list-row">🎯 <span>${interviewed ? `Kamu sudah mendapat <b>${interviewed}</b> interview/offer.` : 'Belum ada interview — tingkatkan CV & portfolio.'}</span></li>
          <li class="list-row">📬 <span>${apps.filter(a => a.status === 'applied').length} lamaran masih menunggu respon.</span></li>
        </ul></div>
    </div>`;
};

