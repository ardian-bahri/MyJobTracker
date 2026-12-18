window.MJT.pages['tracker'] = function () {
  const M = window.MJT;
  const { util: u, store, icon } = M;

  function render() {
    const root = M.layout.init({ page: 'tracker', title: 'Tracker', subtitle: 'Seret kartu untuk mengubah status lamaran.',
      action: { label: 'Tambah Lamaran', onClick: () => M.appForm.open(null, render) } });
    if (!root) return;
    const apps = store.apps.all();
    root.innerHTML = `<div class="kanban">${M.STATUSES.map(s => {
      const items = apps.filter(a => a.status === s.key);
      return `<div class="col" data-status="${s.key}">
        <div class="col-head"><i style="background:${s.color}"></i>${s.label}<span class="count">${items.length}</span></div>
        ${items.map(a => `<div class="k-card" draggable="true" data-id="${a.id}">
          <div class="top">${u.logo(a.company)}<div style="min-width:0"><b>${u.esc(a.position)}</b><div class="muted small">${u.esc(a.company)}</div></div></div>
          <div class="muted small">${u.esc(a.location || '')}</div>
          <div class="foot"><span>${u.fmtDate(a.appliedDate)}</span><span>${a.salary ? u.money(a.salary) : ''}</span></div></div>`).join('')}
        <button class="col-add" data-add="${s.key}">${icon('plus')} Tambah</button></div>`;
    }).join('')}</div>`;

    let dragId = null;
    root.querySelectorAll('.k-card').forEach(c => {
      c.addEventListener('dragstart', e => { dragId = c.dataset.id; c.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', dragId); });
      c.addEventListener('dragend', () => c.classList.remove('dragging'));
      c.addEventListener('click', () => location.hash = '#/application-detail?id=' + c.dataset.id);
    });
    root.querySelectorAll('.col').forEach(col => {
      col.addEventListener('dragover', e => { e.preventDefault(); col.classList.add('over'); });
      col.addEventListener('dragleave', e => { if (!col.contains(e.relatedTarget)) col.classList.remove('over'); });
      col.addEventListener('drop', e => {
        e.preventDefault(); col.classList.remove('over');
        const id = dragId || e.dataTransfer.getData('text/plain');
        const a = store.apps.get(id);
        if (a && a.status !== col.dataset.status) {
          store.apps.update(id, { status: col.dataset.status });
          M.toast(`Dipindah ke ${u.statusMeta(col.dataset.status).label}`);
          render();
        }
      });
    });
    root.querySelectorAll('[data-add]').forEach(b => b.onclick = () => M.appForm.open(null, render, { status: b.dataset.add }));
  }
  render();
};

