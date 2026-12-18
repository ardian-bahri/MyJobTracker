/* Toast notifications */
(function (M) {
  M.toast = function (msg) {
    let host = document.querySelector('.toast-host');
    if (!host) { host = document.createElement('div'); host.className = 'toast-host'; document.body.appendChild(host); }
    const t = document.createElement('div');
    t.className = 'toast'; t.textContent = msg;
    host.appendChild(t);
    setTimeout(() => t.remove(), 2600);
  };
})(window.MJT);
