/* 색 보정 실험실과 선명화 실험실. 실험실 화면과 학생 활동이 함께 쓴다 */
window.LAB = (() => {
const P = PH, fx = (v, d = 2) => { if (!isFinite(v)) return '끝없이 커짐'; const s = Math.abs(v).toFixed(d).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+$)/g, ','); return (v < 0 && +Math.abs(v).toFixed(d) ? '−' : '') + s.join('.'); };
const seg = (k, L, v, l) => `<div class="seg" role="group" aria-label="${l}" data-s="${k}">${L.map(([a, n]) => `<button data-v="${a}" aria-pressed="${String(a) === String(v)}">${n}</button>`).join('')}</div>`;
const onseg = (el, k, f) => el.querySelector(`[data-s="${k}"]`).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; el.querySelectorAll(`[data-s="${k}"] button`).forEach(x => x.setAttribute('aria-pressed', x === b)); f(b.dataset.v); });
const wait = '<p class="sm" data-wait>사진을 읽는 중입니다.</p>';
const eqn = c => `y = ${c[0].toFixed(4)}x ${c[1] < 0 ? '−' : '+'} ${Math.abs(c[1]).toFixed(2)}`;

/* 색 보정. o.only = 1이면 색종이 사진과 학습 부분만 */
async function color(el, o = {}) {
  let ph = o.ph || 'a', kind = 'tr', ch = 0, eta = .3, n = 3000, use = 'mine', spot = JSON.parse(JSON.stringify(P.SPOT)), mine = {}; const names = [['none', '보정 전'], ['mine', '내가 배운 식']];
  el.innerHTML = wait; const I = {}; for (const k of ['aO', 'aS', 'bO', 'bS']) I[k] = await P.load(k);
  el.innerHTML = `${o.only ? '' : seg('ph', [['a', '색종이 (사진 A)'], ['b', '문구류 (사진 B)']], ph, '사진 고르기')}
<div class="cvs"><figure><canvas data-c="o"></canvas><figcaption>원본</figcaption></figure><figure><canvas data-c="s" class="tap2" tabindex="0" aria-label="찍은 사진. 누르면 그 자리의 짝을 모읍니다"></canvas><figcaption>다시 찍은 사진. 누르면 그 자리를 모읍니다</figcaption></figure><figure><canvas data-c="r"></canvas><figcaption data-cap></figcaption></figure></div>
<div class="tools2"><div>${seg('kind', [['tr', '● 배우는 자리'], ['va', '□ 확인하는 자리']], 'tr', '모을 자리')}</div><p class="noprint"><button class="btn w" data-b="def">처음 자리로</button> <button class="btn w" data-b="clr">자리 비우기</button></p><p class="sm" data-info role="status"></p></div>
<div class="two lab2"><div>${seg('ch', [[0, 'R'], [1, 'G'], [2, 'B']], 0, '채널')}<div data-g="sc"></div></div><div><div class="ctl2"><label>학습률 <span class="iv">η</span><input type="range" data-i="eta" min="0.02" max="1" step="0.02" value="0.3"><output data-o="eta"></output></label><label>갱신 횟수<input type="range" data-i="n" min="0" max="3000" step="10" value="3000"><output data-o="n"></output></label></div><div data-g="ls"></div></div></div>
<div class="tw"><table><thead><tr><th>채널</th><th>내가 배운 식</th></tr></thead><tbody data-t="co"></tbody></table></div>
<h3>어떤 식으로 고칠까요?</h3>${seg('use', names, use, '보정식 고르기')}<div class="tw"><table><thead><tr><th>확인하는 자리의 평균제곱오차</th><th>R</th><th>G</th><th>B</th><th>전체</th></tr></thead><tbody data-t="ms"></tbody></table></div>
<p class="sm">보정값을 0부터 255까지로 자르고 반올림하는 일은 화면에 그릴 때만 합니다.</p>`;
  const $ = s => el.querySelector(s), img = t => I[ph + t], co = k => k === 'none' ? P.ID : mine.co || P.ID;
  const mark = () => { const c = $('[data-c="s"]'), x = c.getContext('2d'); P.put(c, img('S')); ['tr', 'va'].forEach(k => spot[ph][k].forEach(([a, b]) => { x.lineWidth = 3; x.strokeStyle = '#fff'; x.fillStyle = '#111'; x.beginPath(); if (k === 'tr') x.arc(a, b, 7, 0, 7); else x.rect(a - 6, b - 6, 12, 12); x.stroke(); if (k === 'tr') x.fill(); else { x.lineWidth = 1.4; x.strokeStyle = '#111'; x.stroke(); } })); };
  const learn = () => { const T = P.pairs(img('S'), img('O'), spot[ph].tr); if (T.length < 40) { mine = {}; return; } const t = [0, 1, 2].map(c => P.train(T, c, eta, n)); mine = { t, co: t.map(q => [q.a, q.b]), T, bad: t.some(q => !isFinite(q.hist.at(-1)[1]) || q.hist.at(-1)[1] > 1e6) }; };
  function draw() {
    P.put($('[data-c="o"]'), img('O')); mark(); const V = P.pairs(img('S'), img('O'), spot[ph].va), avg = k => spot[ph][k].map(p => { const a = P.area(img('S'), img('O'), p); return [0, 1].map(i => a.reduce((s, q) => s + q[i][ch], 0) / a.length); });
    $('[data-info]').textContent = `배우는 자리 ${spot[ph].tr.length}곳(${(spot[ph].tr.length * 36).toLocaleString()}쌍), 확인하는 자리 ${spot[ph].va.length}곳(${(spot[ph].va.length * 36).toLocaleString()}쌍). 한 자리는 6×6칸입니다.`;
    const c = mine.co && !mine.bad ? mine.co[ch] : null, dots = avg('tr'); $('[data-g="sc"]').innerHTML = PLOT({ x: [0, 255], y: [0, 265], xt: [100, 200], yt: [100, 200], xl: '찍은 값 x', yl: '원본 값 y', h: 300, alt: `${P.RGB[ch]} 채널의 짝과 보정식` }, [...(c ? [['fn', { f: x => c[0] * x + c[1] }]] : []), ['fn', { f: x => x, c: 'dash gray' }], ['pts', { p: dots }], ['pts', { p: avg('va'), c: 'open' }]]);
    const H = mine.t ? mine.t[ch].hist.filter(q => isFinite(q[1]) && q[1] < 1e7) : [], top = H.length ? Math.max(100, Math.min(H[0][1] * (mine.bad ? 6 : 1.1), 1e7)) : 100, z = Math.max(10, H.length ? H.at(-1)[0] : 10); $('[data-g="ls"]').innerHTML = H.length ? PLOT({ x: [0, z], y: [0, top], xt: [z], yt: [Math.round(H[0][1])], yf: v => v.toLocaleString(), xl: '갱신 횟수', yl: '손실', h: 236, l: 60, alt: '갱신 횟수에 따른 손실' }, [['line', { p: H }]]) + (mine.bad ? '<p class="msg bad">손실이 끝없이 커집니다. 학습률을 줄여 보세요.</p>' : '') : '<p class="sm">배우는 자리를 두 곳 넘게 모으세요.</p>';
    $('[data-t="co"]').innerHTML = P.RGB.map((r, i) => `<tr><th>${r}</th><td>${mine.co ? mine.bad ? '구하지 못함' : eqn(mine.co[i]) : '아직 없음'}</td></tr>`).join('');
    $('[data-t="ms"]').innerHTML = V.length ? names.map(([k, nm]) => { const m = P.mse(V, co(k)); return `<tr${k === use ? ' class="cur"' : ''}><th>${nm}</th>${k === 'mine' && (!mine.co || mine.bad) ? '<td colspan="4">구하지 못함</td>' : m.ch.map(v => `<td>${fx(v, 1)}</td>`).join('') + `<td><b>${fx(m.all, 1)}</b></td>`}</tr>`; }).join('') : '<tr><td colspan="5">확인하는 자리를 모으세요.</td></tr>';
    P.put($('[data-c="r"]'), P.apply(img('S'), mine.bad && use === 'mine' ? P.ID : co(use))); $('[data-cap]').textContent = names.find(x => x[0] === use)[1] + (use === 'none' ? '' : '으로 고친 사진');
    $('[data-o="eta"]').textContent = eta.toFixed(2); $('[data-o="n"]').textContent = n.toLocaleString() + '번';
  }
  const re = () => { learn(); draw(); };
  if (!o.only) onseg(el, 'ph', v => { ph = v; re(); }); onseg(el, 'kind', v => { kind = v; }); onseg(el, 'ch', v => { ch = +v; draw(); }); onseg(el, 'use', v => { use = v; draw(); });
  $('[data-i="eta"]').oninput = e => { eta = +e.target.value; re(); }; $('[data-i="n"]').oninput = e => { n = +e.target.value; re(); };
  $('[data-b="def"]').onclick = () => { spot[ph] = JSON.parse(JSON.stringify(P.SPOT[ph])); re(); }; $('[data-b="clr"]').onclick = () => { spot[ph] = { tr: [], va: [] }; re(); };
  $('[data-c="s"]').onclick = e => { const c = e.target, b = c.getBoundingClientRect(); spot[ph][kind].push([Math.round((e.clientX - b.left) / b.width * c.width), Math.round((e.clientY - b.top) / b.height * c.height)]); re(); };
  re();
}

/* 확대해서 보기. 화소 하나하나가 네모로 보이게 그린다 */
const zoom = (cv, I, x, y, w = 84, h = 60, dots = []) => { const s = 6; cv.width = w * s; cv.height = h * s; const t = document.createElement('canvas'); P.put(t, I); const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; const X = Math.max(0, Math.min(I.w - w, Math.round(x - w / 2))), Y = Math.max(0, Math.min(I.h - h, Math.round(y - h / 2))); g.drawImage(t, X, Y, w, h, 0, 0, w * s, h * s); dots.forEach(([a, b, n]) => { const u = (a - X + .5) * s, v = (b - Y + .5) * s; g.lineWidth = 2.5; g.strokeStyle = '#fff'; g.strokeRect(u - 7, v - 7, 14, 14); g.fillStyle = '#fff'; g.font = '700 22px sans-serif'; g.fillText(n, u - 7, v - 13); }); };
const PL = [['e0', '① 주황과 청록', 301, 300], ['e1', '② 청록과 빨강', 606, 300], ['e2', '③ 빨강과 파랑', 733, 300], ['or', '주황색 면', 200, 620]];
/* 선명화. o.rows = 처음부터 적어 둘 필터 */
async function sharp(el, o = {}) {
  let n = o.n || 3, k = o.k ?? 1, pl = 'e0', cx = 301, cy = 300, log = []; el.innerHTML = wait; const B = await P.load('blur');
  el.innerHTML = `<div class="two lab2"><div><b>크기 <span class="iv">n</span>×<span class="iv">n</span></b>${seg('n', [[3, '3×3'], [5, '5×5'], [7, '7×7'], [9, '9×9']], n, '필터 크기')}</div><div class="ctl2"><label>강도 <span class="iv">k</span><input type="range" data-i="k" min="0" max="9" step="0.5" value="${k}"><output data-o="k"></output></label><p class="sm" data-f></p></div></div>
<div class="cvs c2"><figure><canvas data-c="z0"></canvas><figcaption>찍은 사진을 확대한 모습</figcaption></figure><figure><canvas data-c="z1"></canvas><figcaption>필터를 건 사진의 같은 자리</figcaption></figure></div>
${seg('pl', PL.map(p => [p[0], p[1]]), pl, '볼 자리')}
<div class="tw"><table><thead><tr><th>빨강 값</th><th data-h="0"></th><th data-h="1"></th><th>두 값의 차이</th></tr></thead><tbody data-t="v"></tbody></table></div>
<p class="noprint"><button class="btn" data-b="log">이 필터를 기록하기</button> <button class="btn w" data-b="clr">기록 지우기</button></p>
<div class="tw"><table><thead><tr><th>두 점의 차이</th><th>①</th><th>②</th><th>③</th></tr></thead><tbody data-t="log"></tbody></table></div>
<details class="deep"><summary>사진 전체 보기</summary><p class="sm">누른 자리로 확대 화면이 옮겨 갑니다.</p><canvas data-c="full" class="tap2"></canvas></details>`;
  const $ = s => el.querySelector(s), dif = I => P.EDGE.map(e => Math.abs(P.at(I, e[1], 300)[0] - P.at(I, e[2], 300)[0]));
  const lg = () => { $('[data-t="log"]').innerHTML = `<tr><th>찍은 사진</th>${dif(B).map(v => `<td>${v}</td>`).join('')}</tr>` + log.map(r => `<tr><th>${r[0]}</th>${r.slice(1).map(v => `<td>${v}</td>`).join('')}</tr>`).join(''); };
  let S = B; function draw() {
    S = P.sharp(B, n, k); const e = { e0: 0, e1: 1, e2: 2 }[pl], two = e !== undefined ? [[P.EDGE[e][1], 300, ''], [P.EDGE[e][2], 300, '']] : [];
    zoom($('[data-c="z0"]'), B, cx, cy, 84, 60, two); zoom($('[data-c="z1"]'), S, cx, cy, 84, 60, two); P.put($('[data-c="full"]'), S);
    const q = two.length ? two : [[296, 300], [306, 300]], v = I => q.map(p => P.at(I, p[0], p[1])[0]); $('[data-h="0"]').textContent = `(${q[0][0]}, 300)`; $('[data-h="1"]').textContent = `(${q[1][0]}, 300)`;
    $('[data-t="v"]').innerHTML = [['찍은 사진', v(B)], ['필터를 건 뒤', v(S)]].map(([a, b]) => `<tr><th>${a}</th><td>${b[0]}</td><td>${b[1]}</td><td><b>${Math.abs(b[0] - b[1])}</b></td></tr>`).join('');
    const N = n * n, mid = (1 + k) * N - k, num = v => Number.isInteger(v) ? v : v.toFixed(1); $('[data-o="k"]').textContent = k; $('[data-f]').innerHTML = `가운데 ${num(mid)}, 나머지 ${N - 1}칸은 ${k ? '−' : ''}${num(k)}. 모두 더하면 ${N}이고, ${N}로 나누므로 계수의 합은 1입니다.`;
  }
  onseg(el, 'n', v => { n = +v; draw(); }); onseg(el, 'pl', v => { pl = v; const p = PL.find(q => q[0] === v); cx = p[2]; cy = p[3]; draw(); }); $('[data-i="k"]').oninput = e => { k = +e.target.value; draw(); };
  $('[data-b="log"]').onclick = () => { const t = `${n}×${n}, k = ${k}`; if (!log.some(r => r[0] === t)) log.push([t, ...dif(S)]); lg(); }; $('[data-b="clr"]').onclick = () => { log = []; lg(); };
  $('[data-c="full"]').onclick = e => { const b = e.target.getBoundingClientRect(); cx = Math.round((e.clientX - b.left) / b.width * B.w); cy = Math.round((e.clientY - b.top) / b.height * B.h); pl = ''; el.querySelectorAll('[data-s="pl"] button').forEach(x => x.setAttribute('aria-pressed', false)); draw(); el.querySelector('.cvs').scrollIntoView({ block: 'center' }); };
  lg(); draw();
}
return { color, sharp, zoom, seg, onseg, fx, eqn };
})();
