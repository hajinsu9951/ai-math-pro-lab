/* 필터 계산과 표, 그래프 그리기. 진행 화면, 학생 활동, 필터 실험실이 함께 쓴다 */
window.HJ = (() => {
const col = v => [50, 50, v, 50, 50, v, 50, 50, v];
/* 3×3 표는 왼쪽 위부터 아홉 수로 적는다 */
const P = {
  flat: Array(9).fill(50), ver: col(10), hor: [50, 50, 50, 50, 50, 50, 10, 10, 10], dot: [50, 50, 50, 50, 10, 50, 50, 50, 50], crack: [10, 50, 50, 50, 10, 50, 50, 50, 10],
  A: col(10), B: col(10), C: [50, 50, 50, 50, 10, 50, 50, 50, 50], D: [50, 50, 50, 50, 52, 50, 50, 50, 50],
  P2: [50, 50, 50, 50, 90, 50, 50, 50, 50], Q2: [50, 50, 50, 50, 50, 50, 10, 10, 10], R2: [50, 10, 50, 50, 10, 50, 50, 10, 50], S2: [50, 50, 50, 50, 46, 50, 50, 50, 50]
};
const F = {
  one: [0, 0, 0, 0, 1, -1, 0, 0, 0], V: [1, 0, -1, 1, 0, -1, 1, 0, -1], H: [1, 1, 1, 0, 0, 0, -1, -1, -1], E: [0, -1, 0, -1, 4, -1, 0, -1, 0], S: [0, -1, 0, -1, 5, -1, 0, -1, 0],
  id: [0, 0, 0, 0, 1, 0, 0, 0, 0], sero: [-1, 2, -1, -1, 2, -1, -1, 2, -1], garo: [-1, -1, -1, 2, 2, 2, -1, -1, -1], diag: [2, -1, -1, -1, 2, -1, -1, -1, 2]
};
const conv = (p, f) => p.reduce((s, x, i) => s + x * f[i], 0), sum = a => a.reduce((s, x) => s + x, 0);
const step = (z, T) => z >= T ? 1 : 0, relu = (z, T) => Math.max(0, z - T);
const m = v => v < 0 ? '−' + Math.abs(v) : String(v), pm = v => v > 0 ? '+' + v : m(v);
/* 밝기를 회색으로. 글자는 바탕에 따라 검정이나 흰색 */
const tone = (v, max = 105) => { const l = Math.round(24 + 74 * Math.min(1, v / max)); return `background:hsl(205 6% ${l}%);color:${l < 60 ? '#fff' : '#10202c'}`; };
/* 표. k = 'p' 밝기, 'f' 필터. o.cap 제목, o.sub 아래 글, o.hot 테를 두를 칸, o.w 한 줄의 칸 수, o.hide 물음표로 둘 칸 */
const grid = (a, k = 'p', o = {}) => `<figure class="g3 ${k}${o.c ? ' ' + o.c : ''}">${o.cap ? `<b>${o.cap}</b>` : ''}<div style="grid-template-columns:repeat(${o.w || 3},1fr)" role="img" aria-label="${(o.cap || (k === 'p' ? '밝기' : '필터')).replace(/<[^>]+>/g, '')} ${a.map((v, i) => o.hide && o.hide.includes(i) ? '빈칸' : v).join(', ')}">${a.map((v, i) => { const q = o.hide && o.hide.includes(i); return `<span class="${o.hot && o.hot.includes(i) ? 'hot' : ''}${k === 'f' && !q ? v > 0 ? ' plus' : v < 0 ? ' minus' : ' zero' : ''}"${k === 'p' ? ` style="${tone(v, o.max)}"` : ''}>${q ? '?' : k === 'f' ? pm(v) : v}</span>`; }).join('')}</div>${o.sub ? `<small>${o.sub}</small>` : ''}</figure>`;
/* 계단 함수와 ReLU의 그래프. 수능 문제지처럼 가는 축에 검은 선 */
let gid = 0;
const graph = (kind, T, o = {}) => {
  const x0 = o.x0 ?? -40, x1 = o.x1 ?? 120, ym = kind === 'step' ? 1.45 : o.ym ?? 90, X = x => 34 + (x - x0) / (x1 - x0) * 330, Y = y => 196 - y / ym * 170, id = 'ar' + (++gid), f = kind === 'step' ? step : relu, tk = [];
  for (let x = Math.ceil(x0 / 20) * 20; x < x1; x += o.dx || 20) if (x) tk.push(x);
  const yt = kind === 'step' ? [1] : o.yt || [20, 40, 60, 80];
  const line = o.blank ? '' : kind === 'step' ? `<path class="ln" d="M${X(x0)} ${Y(0)}H${X(T)}M${X(T)} ${Y(1)}H${X(x1) - 6}"/><circle cx="${X(T)}" cy="${Y(0)}" r="4.5" fill="#fff" stroke="#111" stroke-width="1.8"/><circle cx="${X(T)}" cy="${Y(1)}" r="5"/>` : `<path class="ln" d="M${X(x0)} ${Y(0)}H${X(T)}L${X(Math.min(x1 - 4, T + ym * .97))} ${Y(Math.min(x1 - 4 - T, ym * .97))}"/><circle cx="${X(T)}" cy="${Y(0)}" r="4.5"/>`;
  const pts = (o.pts || []).filter(p => p[1] >= x0 && p[1] <= x1).map(([n, z], i) => `<circle class="pt" cx="${X(z)}" cy="${Y(Math.min(f(z, T), ym))}" r="5.5"/><text class="pn" x="${X(z)}" y="${Y(Math.min(f(z, T), ym)) - 12}" text-anchor="middle">${n}</text>`).join('');
  return `<svg class="gr" viewBox="0 0 400 236" role="img" aria-label="${kind === 'step' ? '계단 함수' : 'ReLU'} 그래프, 기준값 ${T}"><defs><marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z"/></marker></defs><path d="M20 ${Y(0)}H384M${X(0)} 210V14" fill="none" stroke="#111" stroke-width="1.2" marker-end="url(#${id})"/><path d="M${X(0)} 210V14" fill="none" stroke="#111" stroke-width="1.2" marker-end="url(#${id})"/>${tk.map(x => `<path d="M${X(x)} ${Y(0)}v5" stroke="#111"/><text x="${X(x)}" y="${Y(0) + 21}" text-anchor="middle">${m(x)}</text>`).join('')}${yt.map(y => `<path d="M${X(0)} ${Y(y)}h-5" stroke="#111"/><text x="${X(0) - 9}" y="${Y(y) + 5}" text-anchor="end">${y}</text>`).join('')}<text x="${X(0) - 8}" y="${Y(0) + 18}" text-anchor="end">O</text><text x="380" y="${Y(0) + 24}" class="it">z</text><text x="${X(0) + 8}" y="18" class="it">y</text>${o.noT ? '' : `<path d="M${X(T)} ${Y(0)}V22" stroke="#111" stroke-dasharray="4 4"/><text x="${X(T) + 6}" y="30">T = ${T}</text>`}${line}${pts}</svg>`;
};
/* 수직선 위의 스팟. 정상은 ○, 흠집은 ● */
const nline = (pts, o = {}) => {
  const a = o.a ?? 0, b = o.b ?? 180, X = x => 40 + (x - a) / (b - a) * 720, near = {}, tk = [], bin = z => Math.round(X(z) / 16), dup = z => pts.filter(p => bin(p[1]) === bin(z)).length > 1; for (let x = Math.ceil(a / (o.d || 20)) * (o.d || 20); x <= b; x += o.d || 20) tk.push(x);
  return `<svg class="nl" viewBox="0 0 800 ${o.h || 150}" role="img" aria-label="${pts.map(p => `${p[0]} ${p[1]} ${p[2] ? '흠집' : '정상'}`).join(', ')}">${o.T !== undefined ? `<rect x="${X(Math.max(a, o.T))}" y="16" width="${X(b) - X(Math.max(a, o.T)) + 24}" height="74" fill="#f6e3c8"/><path d="M${X(o.T)} 10V100" stroke="#b45f00" stroke-width="2.4"/><text x="${X(o.T)}" y="${(o.h || 150) - 8}" text-anchor="middle" class="tt">T = ${o.T}</text>` : ''}<path d="M20 90H786" stroke="#111" stroke-width="1.3"/>${tk.map(x => `<path d="M${X(x)} 85v10" stroke="#111"/><text x="${X(x)}" y="114" text-anchor="middle">${m(x)}</text>`).join('')}${pts.map(([n, z, bad]) => { const k = bin(z), i = near[k] = (near[k] ?? -1) + 1; return `<circle cx="${X(z)}" cy="${90 - i * 34}" r="9" fill="${bad ? '#10202c' : '#fff'}" stroke="#10202c" stroke-width="2.4"/><text x="${X(z) + (i ? 16 : dup(z) ? -14 : 0)}" y="${i ? 90 - i * 34 + 5 : dup(z) ? 78 : 72}" text-anchor="${i ? 'start' : dup(z) ? 'end' : 'middle'}" class="pn">${n}</text>`; }).join('')}</svg>`;
};
return { P, F, conv, sum, step, relu, m, pm, tone, grid, graph, nline };
})();
