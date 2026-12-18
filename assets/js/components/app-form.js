/* Add / edit application form (shared by several pages) */
(function (M) {
  const { util: u, store } = M;
  const opts = (list, sel) => list.map(v => `<option ${v === sel ? 'selected' : ''}>${u.esc(v)}</option>`).join('');

  M.appForm = {
    open(app, onSaved, defaults) {
      const a = Object.assign({ status: 'applied', type: 'Full-time', source: 'LinkedIn', appliedDate: u.today() }, defaults || {}, app || {});
      M.modal.open({
        title: app ? 'Edit Lamaran' : 'Tambah Lamaran',
        body: `<form id="app-form" novalidate>
          <div class="form-grid">
            <div class="field"><label>Perusahaan *</label><input class="input" name="company" value="${u.esc(a.company)}" required></div>
            <div class="field"><label>Posisi *</label><input class="input" name="position" value="${u.esc(a.position)}" required></div>
            <div class="field"><label>Lokasi</label><input class="input" name="location" value="${u.esc(a.location)}" placeholder="Jakarta / Remote"></div>
            <div class="field"><label>Tipe</label><select class="select" name="type">${opts(M.JOB_TYPES, a.type)}</select></div>
            <div class="field"><label>Gaji (Rp / bulan)</label><input class="input" type="number" name="salary" value="${u.esc(a.salary)}" min="0"></div>
            <div class="field"><label>Status</label><select class="select" name="status">
              ${M.STATUSES.map(s => `<option value="${s.key}" ${s.key === a.status ? 'selected' : ''}>${s.label}</option>`).join('')}</select></div>
            <div class="field"><label>Tanggal Melamar</label><input class="input" type="date" name="appliedDate" value="${u.esc(a.appliedDate)}"></div>
            <div class="field"><label>Deadline</label><input class="input" type="date" name="deadline" value="${u.esc(a.deadline)}"></div>
            <div class="field"><label>Tanggal Interview</label><input class="input" type="date" name="interviewDate" value="${u.esc(a.interviewDate)}"></div>
            <div class="field"><label>Sumber</label><select class="select" name="source">${opts(M.SOURCES, a.source)}</select></div>
            <div class="field"><label>Kontak</label><input class="input" name="contact" value="${u.esc(a.contact)}"></div>
            <div class="field"><label>Link Lowongan</label><input class="input" name="url" value="${u.esc(a.url)}" placeholder="https://"></div>
          </div>
          <div class="field"><label>Catatan</label><textarea class="textarea" name="notes">${u.esc(a.notes)}</textarea></div>
          <p class="error-text hidden" id="app-err">Perusahaan dan posisi wajib diisi.</p>
          <div class="modal-foot"><button type="button" class="btn" data-cancel>Batal</button>
            <button class="btn btn-primary" type="submit">Simpan</button></div>
        </form>`,
        onMount(root, close) {
          root.querySelector('[data-cancel]').onclick = close;
          root.querySelector('form').onsubmit = e => {
            e.preventDefault();
            const data = Object.fromEntries(new FormData(e.target).entries());
            data.company = data.company.trim(); data.position = data.position.trim();
            if (!data.company || !data.position) { root.querySelector('#app-err').classList.remove('hidden'); return; }
            data.salary = data.salary ? Number(data.salary) : 0;
            if (app) store.apps.update(app.id, data); else store.apps.add(data);
            close(); M.toast(app ? 'Lamaran diperbarui' : 'Lamaran ditambahkan');
            if (onSaved) onSaved();
          };
        }
      });
    }
  };
})(window.MJT);
