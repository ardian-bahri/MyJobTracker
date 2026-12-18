(function (M) {
  const err = document.getElementById('err');
  const btn = document.querySelector('button[type=submit]');
  const show = m => { err.textContent = m; err.classList.remove('hidden'); };

  M.auth.init().then(() => {
    M.auth.redirectIfLoggedIn();
    document.getElementById('login-form').onsubmit = async e => {
      e.preventDefault();
      const f = e.target;
      err.classList.add('hidden'); btn.disabled = true; btn.textContent = 'Memproses…';
      const r = await M.auth.login(f.email.value, f.password.value);
      btn.disabled = false; btn.textContent = 'Masuk';
      if (r.error) return show(r.error);
      location.href = '../index.html#/dashboard';
    };
  });
})(window.MJT);
