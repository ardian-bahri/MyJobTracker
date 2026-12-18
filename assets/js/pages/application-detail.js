window.MJT.pages['application-detail'] = function () {
  const M = window.MJT;
  const { util: u, store, icon } = M;
  const id = u.params().get('id');

  function render() {
    const a = store.apps.get(id);
    const root = M.layout.init({ page: 'applications', title: 'Detail Lamaran', subtitle: '' });
    if (!root) return;
    if (!a) { root.innerHTML = `<div class="card empty">Lamaran tidak ditemukan. <a class="link" href="#/applications">Kembali</a></div>`; return; }
    const rems = store.reminders.all().filter(r => r.appId === a.id).sort((x, y) => x.date.localeCompare(y.date));

    const events = [{ date: a.appliedDate, text: 'Lamaran dikirim' }];
    if (a.interviewDate) events.push({ date: a.interviewDate, text: 'Interview' });
    if (a.deadline) events.push({ date: a.deadline, text: 'Deadline' });
    events.sort((x, y) => x.date.localeCompare(y.date));

    root.innerHTML = `
      <a class="link" href="#/applications">← Kembali ke Applications</a>
      <div class="card" style="margin:14px 0 18px"><div class="detail-head">${u.logo(a.company)}
        <div><h1>${u.esc(a.position)}</h1><p class="muted">${u.esc(a.company)} · ${u.esc(a.location || '—')}</p></div>
        <div class="actions">
          <select class="select" id="status-sel" style="width:auto">${M.STATUSES.map(s => `<option value="${s.key}" ${s.key === a.status ? 'selected' : ''}>${s.label}</option>`).join('')}</select>
          <button class="btn" id="edit">${icon('edit')} Edit</button>
          <button class="btn btn-danger" id="del">${icon('trash')} Hapus</button></div></div></div>
      <div class="grid-2">
        <div>
          <div class="card" style="margin-bottom:18px"><div class="card-head"><h2>Informasi Pekerjaan</h2>${u.badge(a.status)}</div>
            <dl class="info-grid" style="margin:0">
              <div><dt>Tipe</dt><dd>${u.esc(a.type)}</dd></div>
              <div><dt>Gaji</dt><dd>${u.money(a.salary)}</dd></div>
              <div><dt>Sumber</dt><dd>${u.esc(a.source)}</dd></div>
              <div><dt>Kontak</dt><dd>${u.esc(a.contact || '—')}</dd></div>
              <div><dt>Tanggal Melamar</dt><dd>${u.fmtDate(a.appliedDate)}</dd></div>
              <div><dt>Deadline</dt><dd>${u.fmtDate(a.deadline)}</dd></div>
              <div><dt>Link</dt><dd>${/^https?:\/\//.test(a.url) ? `<a class="link" target="_blank" rel="noopener" href="${u.esc(a.url)}">Buka lowongan</a>` : '—'}</dd></div>
              <div><dt>Interview</dt><dd>${u.fmtDate(a.interviewDate)}</dd></div>
            </dl></div>
          <div class="card"><div class="card-head"><h2>Catatan</h2></div>
            <textarea class="textarea" id="notes" style="min-height:120px" placeholder="Tulis catatan...">${u.esc(a.notes)}</textarea>
            <div style="margin-top:10px"><button class="btn btn-primary btn-sm" id="save-notes">Simpan Catatan</button></div></div>
        </div>
        <div>
          <div class="card" style="margin-bottom:18px"><div class="card-head"><h2>Timeline</h2></div>
            <ul class="timeline">${events.map(e => `<li><b>${e.text}</b><div class="muted small">${u.fmtDate(e.date)}</div></li>`).join('')}</ul></div>
          <div class="card"><div class="card-head"><h2>Reminder</h2><button class="link" id="add-rem">+ Tambah</button></div>
            ${rems.length ? rems.map(r => `<div class="list-row"><div class="grow"><b>${u.esc(r.title)}</b><span class="muted small">${u.fmtDate(r.date)}</span></div>
              <button class="btn-icon" data-rem="${r.id}">${icon('trash')}</button></div>`).join('') : '<div class="empty">Belum ada reminder.</div>'}</div>
        </div>
      </div>`;

    const $ = x => document.getElementById(x);
    $('status-sel').onchange = e => { store.apps.update(a.id, { status: e.target.value }); M.toast('Status diperbarui'); render(); };
    $('edit').onclick = () => M.appForm.open(a, render);
    $('del').onclick = () => M.modal.confirm(`Hapus lamaran ${a.company}?`, () => { store.apps.remove(a.id); location.hash = '#/applications'; });
    $('save-notes').onclick = () => { store.apps.update(a.id, { notes: $('notes').value }); M.toast('Catatan disimpan'); };
    $('add-rem').onclick = () => M.reminderForm.open({ appId: a.id }, render);
    root.querySelectorAll('[data-rem]').forEach(b => b.onclick = () => { store.reminders.remove(b.dataset.rem); render(); });
  }
  render();
};

