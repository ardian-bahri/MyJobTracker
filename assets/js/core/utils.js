/* Shared helpers & constants */
window.MJT = window.MJT || {};
(function (M) {
  M.STATUSES = [
    { key: 'wishlist', label: 'Wishlist', color: '#7c6fd0' },
    { key: 'applied', label: 'Applied', color: '#3b82c4' },
    { key: 'interview', label: 'Interview', color: '#e09b2d' },
    { key: 'offer', label: 'Offer', color: '#2f9e63' },
    { key: 'rejected', label: 'Rejected', color: '#d65b5b' }
  ];
  M.JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance'];
  M.SOURCES = ['LinkedIn', 'Glints', 'JobStreet', 'Indeed', 'Company Site', 'Referral', 'Other'];

  const u = M.util = {};
  const LOGO_COLORS = ['#3f7d58', '#3b82c4', '#e09b2d', '#7c6fd0', '#d65b5b', '#2a9d8f', '#c46b3b'];

  // UUID v4 (database primary keys are uuid)
  u.uid = () => (window.crypto && crypto.randomUUID ? crypto.randomUUID()
    : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); }));
  u.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  u.statusMeta = key => M.STATUSES.find(s => s.key === key) || M.STATUSES[1];
  u.badge = key => `<span class="badge ${key}">${u.statusMeta(key).label}</span>`;
  u.initials = name => String(name || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  u.logoColor = name => {
    let h = 0; for (const c of String(name)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return LOGO_COLORS[h % LOGO_COLORS.length];
  };
  u.logo = name => `<div class="logo-sq" style="background:${u.logoColor(name)}">${u.esc((name || '?')[0].toUpperCase())}</div>`;

  u.pad = n => String(n).padStart(2, '0');
  u.iso = d => `${d.getFullYear()}-${u.pad(d.getMonth() + 1)}-${u.pad(d.getDate())}`;
  u.today = () => u.iso(new Date());
  u.parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  u.addDays = (n, from) => { const d = from ? new Date(from) : new Date(); d.setDate(d.getDate() + n); return u.iso(d); };
  u.fmtDate = s => s ? u.parse(s).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
  u.daysUntil = s => Math.round((u.parse(s) - u.parse(u.today())) / 86400000);
  u.relative = s => {
    const d = u.daysUntil(s);
    if (d === 0) return 'Hari ini';
    if (d === 1) return 'Besok';
    if (d === -1) return 'Kemarin';
    return d > 0 ? `${d} hari lagi` : `${-d} hari lalu`;
  };
  u.money = v => v ? 'Rp ' + Number(v).toLocaleString('id-ID') : '—';
  u.params = () => (M.route && M.route.params) || new URLSearchParams();
})(window.MJT);

