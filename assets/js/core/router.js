/* Tiny hash router: #/page?key=value. The shell stays mounted; only page content swaps. */
window.MJT = window.MJT || {};
(function (M) {
  M.pages = {};
  M.route = { name: 'dashboard', params: new URLSearchParams() };

  function parse() {
    const raw = location.hash.replace(/^#\/?/, '');
    const [name, query] = raw.split('?');
    return { name: M.pages[name] ? name : 'dashboard', params: new URLSearchParams(query || '') };
  }

  function render() {
    if (!M.auth.require()) return;
    M.route = parse();
    if (M.layout.closeNav) M.layout.closeNav();
    M.pages[M.route.name]();
    window.scrollTo(0, 0);
  }

  M.router = {
    start() {
      window.addEventListener('hashchange', render);
      if (!location.hash) history.replaceState(null, '', '#/dashboard');
      render();
    },
    refresh: render,
    go(path) { location.hash = '#/' + path; }
  };
})(window.MJT);
