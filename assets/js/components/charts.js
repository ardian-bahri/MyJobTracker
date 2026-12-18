/* Dependency-free SVG charts */
(function (M) {
  M.charts = {
    line(values, labels) {
      const W = 520, H = 210, pl = 30, pr = 10, pt = 14, pb = 28;
      const max = Math.max(4, ...values), n = values.length;
      const x = i => pl + (i * (W - pl - pr)) / Math.max(1, n - 1);
      const y = v => pt + (H - pt - pb) * (1 - v / max);
      const pts = values.map((v, i) => [x(i), y(v)]);
      // smooth path
      let d = `M${pts[0][0]},${pts[0][1]}`;
      for (let i = 1; i < pts.length; i++) {
        const cx = (pts[i - 1][0] + pts[i][0]) / 2;
        d += ` C${cx},${pts[i - 1][1]} ${cx},${pts[i][1]} ${pts[i][0]},${pts[i][1]}`;
      }
      const area = `${d} L${x(n - 1)},${H - pb} L${x(0)},${H - pb} Z`;
      let grid = '';
      for (let g = 0; g <= 4; g++) {
        const v = Math.round((max * g) / 4), gy = y((max * g) / 4);
        grid += `<line x1="${pl}" x2="${W - pr}" y1="${gy}" y2="${gy}" stroke="#e5ebe7" stroke-dasharray="3 4"/>
                 <text x="${pl - 6}" y="${gy + 4}" font-size="10" fill="#7a8780" text-anchor="end">${v}</text>`;
      }
      const xl = labels.map((l, i) => `<text x="${x(i)}" y="${H - 8}" font-size="10" fill="#7a8780" text-anchor="middle">${l}</text>`).join('');
      const dots = pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="#fff" stroke="#3f7d58" stroke-width="2"/>`).join('');
      return `<svg viewBox="0 0 ${W} ${H}"><defs><linearGradient id="lg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#3f7d58" stop-opacity=".28"/><stop offset="1" stop-color="#3f7d58" stop-opacity="0"/></linearGradient></defs>
        ${grid}<path d="${area}" fill="url(#lg)"/><path d="${d}" fill="none" stroke="#3f7d58" stroke-width="2.5"/>${dots}${xl}</svg>`;
    },

    donut(segments, centerValue, centerLabel) {
      const total = segments.reduce((s, x) => s + x.value, 0);
      const r = 62, c = 2 * Math.PI * r;
      let off = 0, arcs = '';
      if (total === 0) arcs = `<circle cx="85" cy="85" r="${r}" fill="none" stroke="#e5ebe7" stroke-width="22"/>`;
      segments.forEach(s => {
        if (!s.value) return;
        const len = (s.value / total) * c;
        arcs += `<circle cx="85" cy="85" r="${r}" fill="none" stroke="${s.color}" stroke-width="22"
          stroke-dasharray="${len} ${c - len}" stroke-dashoffset="${-off}" transform="rotate(-90 85 85)"/>`;
        off += len;
      });
      return `<svg viewBox="0 0 170 170">${arcs}
        <text x="85" y="84" text-anchor="middle" font-size="26" font-weight="700" fill="#1c2a22">${centerValue}</text>
        <text x="85" y="102" text-anchor="middle" font-size="11" fill="#7a8780">${centerLabel}</text></svg>`;
    },

    legend(segments) {
      return `<ul class="legend">${segments.map(s => `<li><i style="background:${s.color}"></i>${s.label}<b>${s.value}</b></li>`).join('')}</ul>`;
    },

    /* applications per week for the last n weeks */
    weekly(apps, n) {
      const u = M.util, values = [], labels = [];
      for (let i = n - 1; i >= 0; i--) {
        const end = u.parse(u.addDays(-i * 7)), start = new Date(end); start.setDate(end.getDate() - 6);
        values.push(apps.filter(a => { const d = u.parse(a.appliedDate); return d >= start && d <= end; }).length);
        labels.push(end.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }));
      }
      return { values, labels };
    },

    statusSegments(apps) {
      return M.STATUSES.map(s => ({ label: s.label, color: s.color, value: apps.filter(a => a.status === s.key).length }));
    }
  };
})(window.MJT);
