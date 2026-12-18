/* Generic modal + confirm dialog */
(function (M) {
  M.modal = {
    open({ title, body, onMount }) {
      const el = document.createElement('div');
      el.className = 'modal-backdrop';
      el.innerHTML = `<div class="modal" role="dialog">
        <div class="modal-head"><h2>${M.util.esc(title)}</h2>
        <button class="btn-icon" data-close aria-label="Tutup">${M.icon('x')}</button></div>
        <div class="modal-body">${body}</div></div>`;
      const close = () => el.remove();
      el.addEventListener('mousedown', e => { if (e.target === el) close(); });
      el.querySelector('[data-close]').onclick = close;
      document.body.appendChild(el);
      if (onMount) onMount(el.querySelector('.modal-body'), close);
      return close;
    },
    confirm(message, onYes, label) {
      this.open({
        title: 'Konfirmasi',
        body: `<p>${M.util.esc(message)}</p><div class="modal-foot" style="margin-top:20px">
          <button class="btn" data-no>Batal</button>
          <button class="btn btn-danger" data-yes>${label || 'Hapus'}</button></div>`,
        onMount(root, close) {
          root.querySelector('[data-no]').onclick = close;
          root.querySelector('[data-yes]').onclick = () => { close(); onYes(); };
        }
      });
    }
  };
})(window.MJT);
