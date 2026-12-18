window.MJT.pages['applications'] = function () {
  const M = window.MJT;
  const { util: u, store, icon } = M;
  const state = { q: u.params().get('q') || '', status: 'all', sort: 'newest' };

  function filtered() {
    let list = store.apps.all();
    const q = state.q.trim().toLowerCase();
    if (q) list = list.filter(a => (a.company + ' ' + a.position + ' ' + a.location).toLowerCase().includes(q));
    if (state.status !== 'all') list = list.filter(a => a.status === state.status);
    const sorters = {
      newest: (a, b) => b.appliedDate.localeCompare(a.appliedDate),
      oldest: (a, b) => a.appliedDate.localeCompare(b.appliedDate),
      company: (a, b) => a.company.localeCompare(b.company),
      salary: (a, b) => (b.salary || 0) - (a.salary || 0)
    };
    return list.sort(sorters[state.sort]);
  }

  function rows() {
    const list = filtered();
    if (!list.length) return `<tr><td colspan="7"><div class="empty">Tidak ada lamaran yang cocok.</div></td></tr>`;
    return list.map(a => `<tr data-id="${a.id}">
      <td><div class="cell-company">${u.logo(a.company)}<div><b>${u.esc(a.company)}</b><span class="muted small">${u.esc(a.source)}</span></div></div></td>
      <td>${u.esc(a.position)}</td><td>${u.esc(a.location || '—')}</td>
      <td data-label="Tanggal">${u.fmtDate(a.appliedDate)}</td><td data-label="Gaji">${u.money(a.salary)}</td><td data-label="Status">${u.badge(a.status)}</td>
      <td style="white-space:nowrap;justify-content:flex-end"><button class="btn-icon" data-edit="${a.id}" title="Edit">${icon('edit')}</button>
        <button class="btn-icon" data-del="${a.id}" title="Hapus">${icon('trash')}</button></td></tr>`).join('');
  }

  function render() {
    const root = M.layout.init({ page: 'applications', title: 'Applications', subtitle: 'Semua lamaran kerjamu.',
      action: { label: 'Tambah Lamaran', onClick: () => M.appForm.open(null, refresh) } });
    if (!root) return;
    root.innerHTML = `
      <div class="toolbar">
        <input class="input grow" id="f-q" placeholder="Cari perusahaan, posisi, lokasi..." value="${u.esc(state.q)}">
        <select class="select" id="f-status"><option value="all">Semua Status</option>
          ${M.STATUSES.map(s => `<option value="${s.key}">${s.label}</option>`).join('')}</select>
        <select class="select" id="f-sort">
          <option value="newest">Terbaru</option><option value="oldest">Terlama</option>
          <option value="company">Perusahaan A-Z</option><option value="salary">Gaji tertinggi</option></select>
      </div>
      <div class="card" style="padding:8px 12px"><div class="table-wrap"><table class="table">
        <thead><tr><th>Perusahaan</th><th>Posisi</th><th>Lokasi</th><th>Tanggal</th><th>Gaji</th><th>Status</th><th></th></tr></thead>
        <tbody id="rows"></tbody></table></div>
        <p class="muted small" id="count" style="padding:12px"></p></div>`;

    const $ = id => document.getElementById(id);
    $('f-status').value = state.status; $('f-sort').value = state.sort;
    $('f-q').oninput = e => { state.q = e.target.value; refresh(); };
    $('f-status').onchange = e => { state.status = e.target.value; refresh(); };
    $('f-sort').onchange = e => { state.sort = e.target.value; refresh(); };
    $('rows').onclick = e => {
      const edit = e.target.closest('[data-edit]'), del = e.target.closest('[data-del]'), tr = e.target.closest('tr[data-id]');
      if (edit) return M.appForm.open(store.apps.get(edit.dataset.edit), refresh);
      if (del) return M.modal.confirm('Hapus lamaran ini?', () => { store.apps.remove(del.dataset.del); M.toast('Lamaran dihapus'); refresh(); });
      if (tr) location.hash = '#/application-detail?id=' + tr.dataset.id;
    };
    refresh();
  }

  function refresh() {
    document.getElementById('rows').innerHTML = rows();
    document.getElementById('count').textContent = `Menampilkan ${filtered().length} dari ${store.apps.all().length} lamaran`;
  }
  render();
};

