window.MJT.pages['profile'] = function () {
  const M = window.MJT;
  const { util: u, store } = M;
  const root = M.layout.init({ page: 'profile', title: 'Profile', subtitle: 'Kelola informasi akun dan preferensi.' });
  if (!root) return;
  const user = M.auth.user();
  const prefs = store.prefs.get();
  const PREF_LIST = [
    ['emailReminders', 'Email reminder', 'Dapatkan pengingat follow-up lamaran.'],
    ['interviewAlerts', 'Notifikasi interview', 'Ingatkan 1 hari sebelum interview.'],
    ['weeklySummary', 'Ringkasan mingguan', 'Rekap progres setiap Senin.']
  ];

  root.innerHTML = `
    <div class="card profile-top"><div class="avatar lg">${u.esc(u.initials(user.name))}</div>
      <div><h2 style="font-size:20px">${u.esc(user.name)}</h2><p class="muted">${u.esc(user.title || 'Job Seeker')} · ${u.esc(user.email)}</p></div></div>
    <div class="grid-eq">
      <form class="card" id="profile-form" novalidate><div class="card-head"><h2>Informasi Pribadi</h2></div>
        <div class="field"><label>Nama</label><input class="input" name="name" value="${u.esc(user.name)}"></div>
        <div class="field"><label>Email</label><input class="input" name="email" value="${u.esc(user.email)}" disabled></div>
        <div class="field"><label>Posisi yang dicari</label><input class="input" name="title" value="${u.esc(user.title || '')}"></div>
        <div class="field"><label>Lokasi</label><input class="input" name="location" value="${u.esc(user.location || '')}"></div>
        <button class="btn btn-primary" type="submit">Simpan Perubahan</button></form>
      <div class="card"><div class="card-head"><h2>Preferensi Notifikasi</h2></div>
        ${PREF_LIST.map(([k, t, d]) => `<div class="pref-row"><div><b>${t}</b><div class="muted small">${d}</div></div>
          <label class="switch"><input type="checkbox" data-pref="${k}" ${prefs[k] ? 'checked' : ''}><span></span></label></div>`).join('')}</div>
    </div>
    <div class="card danger-zone" style="margin-bottom:18px"><div><h3>Data Contoh</h3><p class="muted">Tambahkan beberapa lamaran & reminder contoh untuk mencoba aplikasi.</p></div>
      <button class="btn" id="sample">Isi Data Contoh</button></div>
    <div class="card danger-zone"><div><h3>Hapus Semua Data</h3><p class="muted">Hapus semua lamaran & reminder milikmu secara permanen.</p></div>
      <button class="btn btn-danger" id="reset">Hapus Semua</button></div>`;

  document.getElementById('profile-form').onsubmit = e => {
    e.preventDefault();
    const f = e.target;
    if (!f.name.value.trim()) return M.toast('Nama tidak boleh kosong');
    M.auth.updateProfile({ name: f.name.value.trim(), title: f.title.value.trim(), location: f.location.value.trim() })
      .then(() => { M.toast('Profil disimpan'); M.router.refresh(); });
  };
  root.querySelectorAll('[data-pref]').forEach(c => c.onchange = () => {
    prefs[c.dataset.pref] = c.checked; store.prefs.set(prefs); M.toast('Preferensi disimpan');
  });
  const guard = (fn, ok) => async () => {
    try { await fn(); M.toast(ok); } catch (e) { M.toast('Gagal: ' + (e.message || e)); }
    M.router.refresh();
  };
  document.getElementById('sample').onclick = guard(() => M.seed.insertSample(), 'Data contoh ditambahkan');
  document.getElementById('reset').onclick = () => M.modal.confirm('Semua lamaran dan reminder akan dihapus permanen. Lanjutkan?',
    guard(() => store.clearAll(), 'Semua data dihapus'), 'Hapus Semua');
};

