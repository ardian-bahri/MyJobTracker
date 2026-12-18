/* Auth via Supabase. Profile fields live in user_metadata (display only, never used for authorization). */
window.MJT = window.MJT || {};
(function (M) {
  let current = null;
  const loginPath = () => (location.pathname.includes('/pages/') ? 'login.html' : 'pages/login.html');

  const shape = u => u && ({
    id: u.id, email: u.email,
    name: (u.user_metadata && u.user_metadata.name) || u.email.split('@')[0],
    title: (u.user_metadata && u.user_metadata.title) || '',
    location: (u.user_metadata && u.user_metadata.location) || '',
    prefs: (u.user_metadata && u.user_metadata.prefs) || null
  });

  const translate = e => {
    const m = (e && e.message) || 'Terjadi kesalahan.';
    if (/invalid login/i.test(m)) return 'Email atau password salah.';
    if (/already registered/i.test(m)) return 'Email sudah terdaftar.';
    if (/email not confirmed/i.test(m)) return 'Email belum dikonfirmasi. Cek inbox kamu.';
    if (/rate limit/i.test(m)) return 'Terlalu banyak percobaan, coba lagi nanti.';
    return m;
  };

  M.auth = {
    async init() {
      const cfg = window.MJT_CONFIG;
      M.sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
      const { data } = await M.sb.auth.getSession();
      current = shape(data.session && data.session.user);
      M.sb.auth.onAuthStateChange((_e, session) => { current = shape(session && session.user); });
    },
    user: () => current,
    require() {
      if (!current) { location.replace(loginPath()); return false; }
      return true;
    },
    redirectIfLoggedIn() { if (current) location.replace('../index.html#/dashboard'); },

    async register({ name, email, password, title }) {
      const { data, error } = await M.sb.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: location.origin + '/index.html', data: { name: name.trim(), title: title || '', location: '' } } });
      if (error) return { error: translate(error) };
      if (!data.session) return { confirm: true };   // email confirmation is enabled in Supabase
      current = shape(data.user);
      return { ok: true };
    },
    async login(email, password) {
      const { data, error } = await M.sb.auth.signInWithPassword({ email: email.trim(), password });
      if (error) return { error: translate(error) };
      current = shape(data.user);
      return { ok: true };
    },
    async updateProfile(patch) {
      const { data, error } = await M.sb.auth.updateUser({ data: patch });
      if (error) { M.toast && M.toast(translate(error)); return; }
      current = shape(data.user);
    },
    async logout() {
      await M.sb.auth.signOut();
      location.href = loginPath();
    }
  };

  document.querySelectorAll('[data-toggle-pw]').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = btn.parentElement.querySelector('input');
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.setAttribute('aria-label', show ? 'Sembunyikan password' : 'Tampilkan password');
      btn.querySelector('.eye-open').classList.toggle('hidden', show);
      btn.querySelector('.eye-closed').classList.toggle('hidden', !show);
    });
  });
})(window.MJT);
