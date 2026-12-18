/* Add reminder modal (used by calendar & application detail) */
(function (M) {
  const { util: u, store } = M;
  M.reminderForm = {
    open(defaults, onSaved) {
      const d = Object.assign({ date: u.today(), appId: '', title: '' }, defaults || {});
      const apps = store.apps.all();
      M.modal.open({
        title: 'Tambah Reminder',
        body: `<form novalidate>
          <div class="field"><label>Judul *</label><input class="input" name="title" value="${u.esc(d.title)}" placeholder="Follow up recruiter"></div>
          <div class="form-grid">
            <div class="field"><label>Tanggal</label><input class="input" type="date" name="date" value="${u.esc(d.date)}"></div>
            <div class="field"><label>Terkait Lamaran</label><select class="select" name="appId"><option value="">— Tidak ada —</option>
              ${apps.map(a => `<option value="${a.id}" ${a.id === d.appId ? 'selected' : ''}>${u.esc(a.company)} – ${u.esc(a.position)}</option>`).join('')}</select></div>
          </div>
          <p class="error-text hidden">Judul wajib diisi.</p>
          <div class="modal-foot"><button type="button" class="btn" data-cancel>Batal</button><button class="btn btn-primary" type="submit">Simpan</button></div>
        </form>`,
        onMount(root, close) {
          root.querySelector('[data-cancel]').onclick = close;
          root.querySelector('form').onsubmit = e => {
            e.preventDefault();
            const f = e.target;
            if (!f.title.value.trim()) return root.querySelector('.error-text').classList.remove('hidden');
            store.reminders.add({ title: f.title.value.trim(), date: f.date.value || u.today(), appId: f.appId.value });
            close(); M.toast('Reminder ditambahkan'); if (onSaved) onSaved();
          };
        }
      });
    }
  };
})(window.MJT);
