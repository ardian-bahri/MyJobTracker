(function (M) {
  const err = document.getElementById('err');
  const btn = document.querySelector('button[type=submit]');
  const show = (m, ok) => { err.textContent = m; err.style.color = ok ? 'var(--primary-dark)' : ''; err.classList.remove('hidden'); };

  M.auth.init().then(() => {
    M.auth.redirectIfLoggedIn();
    document.getElementById('register-form').onsubmit = async e => {
      e.preventDefault();
      const f = e.target;
      err.classList.add('hidden');
      if (!f.name.value.trim() || !f.email.value.trim()) return show('Nama dan email wajib diisi.');
      if (f.password.value.length < 6) return show('Password minimal 6 karakter.');
      btn.disabled = true; btn.textContent = 'Memproses…';
      const r = await M.auth.register({ name: f.name.value, email: f.email.value, password: f.password.value, title: f.title.value });
      btn.disabled = false; btn.textContent = 'Buat Akun';
      if (r.error) return show(r.error);
      if (r.confirm) return show('Akun dibuat! Cek email kamu untuk konfirmasi, lalu masuk.', true);
      location.href = '../index.html#/dashboard';
    };
  });
})(window.MJT);
