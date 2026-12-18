/* App shell: built once, then only the page header + content change (no full reloads).
   Pages call: const content = MJT.layout.init({ page, title, subtitle, action }) */
(function (M) {
  const { icon, util: u } = M;
  const NAV = [
    ['dashboard', 'Dashboard', 'dashboard'],
    ['applications', 'Applications', 'briefcase'],
    ['tracker', 'Tracker', 'kanban'],
    ['calendar', 'Calendar', 'calendar'],
    ['analytics', 'Analytics', 'chart'],
    ['profile', 'Profile', 'user']
  ];
  const $ = id => document.getElementById(id);

  function buildShell() {
    const app = $('app');
    app.className = 'app';
    app.innerHTML = `
      <div class="sidebar-backdrop" id="backdrop"></div>
      <aside class="sidebar" id="sidebar">
        <div class="logo"><div class="logo-mark">${icon('briefcase')}</div>MyJobTracker</div>
        <nav class="nav">${NAV.map(n => `<a href="#/${n[0]}" data-nav="${n[0]}">${icon(n[2])}${n[1]}</a>`).join('')}</nav>
        <div class="side-card"><div class="leaf">🌿</div>
          <h3>Keep going!</h3><p>Setiap lamaran membawamu lebih dekat ke pekerjaan impian.</p>
          <button class="btn btn-primary btn-sm btn-block" id="side-add">${icon('plus')} Tambah Lamaran</button></div>
      </aside>
      <div class="main">
        <header class="topbar">
          <button class="menu-btn" id="menu-btn" aria-label="Menu">${icon('menu')}</button>
          <form class="search-box" id="global-search">${icon('search')}<input name="q" placeholder="Cari perusahaan atau posisi..."></form>
          <div class="spacer"></div>
          <a class="icon-btn" href="#/calendar" title="Reminder">${icon('bell')}<span class="dot hidden" id="bell-dot"></span></a>
          <div class="user-chip" id="user-chip">
            <div class="avatar" id="u-avatar"></div><span class="uname"><b id="u-name"></b></span>
            <div class="user-menu" id="user-menu">
              <a href="#/profile">${icon('user')} Profil</a>
              <button id="logout">${icon('logout')} Keluar</button></div>
          </div>
        </header>
        <main class="content">
          <div class="page-head"><div><h1 id="p-title"></h1><p id="p-sub"></p></div><div id="head-action"></div></div>
          <div id="content"></div>
        </main>
      </div>`;

    const toggleNav = on => { $('sidebar').classList.toggle('open', on); $('backdrop').classList.toggle('show', on); };
    M.layout.closeNav = () => toggleNav(false);
    $('menu-btn').onclick = () => toggleNav();
    $('backdrop').onclick = () => toggleNav(false);
    $('user-chip').onclick = e => { e.stopPropagation(); $('user-menu').classList.toggle('open'); };
    document.addEventListener('click', () => $('user-menu').classList.remove('open'));
    $('logout').onclick = M.auth.logout;
    $('global-search').onsubmit = e => {
      e.preventDefault();
      const q = e.target.q.value; e.target.q.value = '';
      location.hash = '#/applications?q=' + encodeURIComponent(q);
    };
    $('side-add').onclick = () => { toggleNav(false); M.appForm.open(null, () => M.router.refresh()); };
  }

  M.layout = {
    init({ page, title, subtitle, action }) {
      if (!M.auth.require()) return null;
      if (!$('sidebar')) buildShell();
      const user = M.auth.user();

      document.title = `${title} · MyJobTracker`;
      document.querySelectorAll('[data-nav]').forEach(a => a.classList.toggle('active', a.dataset.nav === page));
      $('u-avatar').textContent = u.initials(user.name);
      $('u-name').textContent = user.name;
      $('p-title').textContent = title;
      $('p-sub').textContent = subtitle || '';
      const soon = M.store.reminders.all().some(r => u.daysUntil(r.date) >= 0 && u.daysUntil(r.date) <= 3);
      $('bell-dot').classList.toggle('hidden', !soon);

      const head = $('head-action');
      head.innerHTML = action ? `<button class="btn btn-primary" id="head-btn">${icon('plus')} ${u.esc(action.label)}</button>` : '';
      if (action) $('head-btn').onclick = action.onClick;

      const content = $('content');
      const fresh = content.cloneNode(false);   // drop old content/listeners, restart fade-in
      content.replaceWith(fresh);
      return fresh;
    }
  };
})(window.MJT);
