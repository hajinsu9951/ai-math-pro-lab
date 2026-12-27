/* 좌표평면 그림. 수능 문제지처럼 가는 화살표 축에 검은 선을 쓴다
   PLOT({x:[-1,5], y:[0,10], xt:[..], yt:[..], xl:'x', yl:'y', w, h}, [그릴 것]) */
window.PLOT = (() => {
let id = 0; const t = v => { const s = String(v); return s[0] === '-' ? '−' + s.slice(1) : s; };
return (o, items = []) => {
  const W = o.w || 460, H = o.h || 300, l = o.l ?? 46, r = 26, tp = 26, b = o.b ?? 34, [x0, x1] = o.x, [y0, y1] = o.y, X = v => l + (v - x0) / (x1 - x0) * (W - l - r), Y = v => H - b - (v - y0) / (y1 - y0) * (H - tp - b), k = 'pa' + (++id);
  const ax = o.ax ?? Math.min(Math.max(0, y0), y1), ay = o.ay ?? Math.min(Math.max(0, x0), x1), cl = v => Math.max(-2000, Math.min(4000, v));
  const D = { line: p => `<path class="ln ${p.c || ''}" d="${p.p.map((q, i) => `${i ? 'L' : 'M'}${cl(X(q[0])).toFixed(1)} ${cl(Y(q[1])).toFixed(1)}`).join('')}"/>`,
    fn: p => { const a = p.a ?? x0, z = p.z ?? x1, n = p.n || 120, q = []; for (let i = 0; i <= n; i++) { const x = a + (z - a) * i / n; q.push([x, p.f(x)]); } return D.line({ p: q, c: p.c }); },
    pts: p => p.p.map((q, i) => `<circle class="pt ${p.c || ''}" cx="${cl(X(q[0])).toFixed(1)}" cy="${cl(Y(q[1])).toFixed(1)}" r="${p.r || 5}"/>${p.n && p.n[i] !== undefined ? `<text class="pn" x="${X(q[0]) + (p.dx ?? 8)}" y="${Y(q[1]) + (p.dy ?? -8)}">${p.n[i]}</text>` : ''}`).join(''),
    v: p => `<path class="gd ${p.c || ''}" d="M${X(p.x)} ${H - b}V${tp}"/>${p.n ? `<text x="${X(p.x) + 5}" y="${tp + 12}">${p.n}</text>` : ''}`,
    h: p => `<path class="gd ${p.c || ''}" d="M${l} ${Y(p.y)}H${W - r}"/>${p.n ? `<text x="${W - r}" y="${Y(p.y) - 6}" text-anchor="end">${p.n}</text>` : ''}`,
    band: p => `<rect class="bd" x="${X(Math.max(x0, p.a))}" y="${tp}" width="${X(Math.min(x1, p.z)) - X(Math.max(x0, p.a))}" height="${H - b - tp}"/>`,
    arr: p => p.p.slice(1).map((q, i) => { const a = p.p[i], x = cl(X(a[0])), y = cl(Y(a[1])), u = cl(X(q[0])), w = cl(Y(q[1])); return Math.hypot(u - x, w - y) < 3 ? '' : `<path class="ar" marker-end="url(#${k}r)" d="M${x.toFixed(1)} ${y.toFixed(1)}L${u.toFixed(1)} ${w.toFixed(1)}"/>`; }).join(''),
    text: p => `<text class="${p.c || ''}" x="${X(p.x)}" y="${Y(p.y)}" text-anchor="${p.a || 'start'}">${p.t}</text>` };
  const back = items.filter(i => i[0] === 'band'), rest = items.filter(i => i[0] !== 'band');
  return `<svg class="plot" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.alt || '그래프'}"><defs><marker id="${k}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0L10 5L0 10z"/></marker><marker id="${k}r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#b45f00"/></marker><clipPath id="${k}c"><rect x="${l - 8}" y="${tp - 10}" width="${W - l - r + 16}" height="${H - tp - b + 18}"/></clipPath></defs>${back.map(i => D.band(i[1])).join('')}<path class="ax" marker-end="url(#${k})" d="M${l - 10} ${Y(ax)}H${W - 6}"/><path class="ax" marker-end="url(#${k})" d="M${X(ay)} ${H - b + 10}V8"/>${(o.xt || []).map(v => `<path class="ax" d="M${X(v)} ${Y(ax)}v5"/><text x="${X(v)}" y="${Y(ax) + 19}" text-anchor="middle">${o.xf ? o.xf(v) : t(v)}</text>`).join('')}${(o.yt || []).map(v => `<path class="ax" d="M${X(ay)} ${Y(v)}h-5"/><text x="${X(ay) - 8}" y="${Y(v) + 5}" text-anchor="end">${o.yf ? o.yf(v) : t(v)}</text>`).join('')}${o.O === 0 || ax || ay ? '' : `<text x="${X(ay) - 6}" y="${Y(ax) + 17}" text-anchor="end">O</text>`}<text class="it" x="${W - 6}" y="${Y(ax) - 9}" text-anchor="end">${o.xl || 'x'}</text><text class="it" x="${X(ay) + 9}" y="16">${o.yl || 'y'}</text><g clip-path="url(#${k}c)">${rest.map(i => D[i[0]](i[1])).join('')}</g></svg>`;
};
})();
