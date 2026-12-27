/* 내 보폭을 학습하는 AI, 둘러보는 화면. 기록은 이 화면을 위해 지어 쓴 수다 */
(() => {
const { S_, tbl, ctl, live, btns, seg, iv, fx, vals, put, area } = CL;
const Y = [4, 8, 12, 16], X = [6, 13, 19, 25], N = Y.length, mean = f => X.reduce((s, x, i) => s + f(x, Y[i]), 0) / N;
const p = mean(x => x * x), q = mean((x, y) => x * y), c = mean((x, y) => y * y), L = a => p * a * a - 2 * q * a + c, d = a => 2 * p * a - 2 * q, best = q / p;
const path = (k, n) => { const r = [0]; for (let i = 0; i < n; i++) r.push(r[i] - k * d(r[i])); return r; };
const eta = v => v.toFixed(4);

/* 걸은 자취 */
const strip = () => { const W = 760, m = v => 34 + v / 17 * (W - 60), pos = []; let i = 0; for (let k = 1; k <= X[N - 1]; k++) { while (k > X[i]) i++; const a = i ? X[i - 1] : 0, ya = i ? Y[i - 1] : 0; pos.push(ya + (Y[i] - ya) * (k - a) / (X[i] - a)); } return `<svg class="walk" viewBox="0 0 ${W} 132" role="img" aria-label="16미터를 걸은 발자국">${[0, ...Y].map(v => `<path d="M${m(v)} 26V104"/><text x="${m(v)}" y="18">${v} m</text>`).join('')}${pos.map((v, k) => `<ellipse class="${X.includes(k + 1) ? 'on' : ''}" cx="${m(v)}" cy="${k % 2 ? 80 : 52}" rx="6.5" ry="4.2"/>`).join('')}${X.map((v, k) => `<text class="on" x="${m(Y[k])}" y="124">${v}걸음</text>`).join('')}</svg>`; };
const dots = a => PLOT({ x: [0, 28], y: [0, 20], xt: X, yt: Y, xl: '걸음 수', yl: '거리 (m)', w: 620, h: 330, alt: '걸음 수와 거리의 점과 직선' }, [...X.map((x, i) => ['line', { p: [[x, Y[i]], [x, a * x]], c: 'hot' }]), ['fn', { f: x => a * x }], ['pts', { p: X.map((x, i) => [x, Y[i]]) }]]);
const bowl = (a, more = []) => PLOT({ x: [0, 1.4], y: [0, 180], xt: [.2, .4, .6, .8, 1, 1.2], yt: [50, 100, 150], xl: 'a', yl: '손실', w: 620, h: 330, alt: '보폭에 따른 손실의 그래프' }, [['fn', { f: L }], ...more]);

S_('1-1', '걸음 기록 보기', '', () => `
<p>복도를 16 m 걸으며 4 m마다 몇 번째 걸음인지 적었습니다. 이 화면을 위해 지어 쓴 기록입니다.</p><div class="wd">${strip()}</div>
${tbl(['거리', ...Y.map(y => y + ' m')], [['걸음 수', ...X]])}
<p>가로에 걸음 수, 세로에 거리를 두면 기록 하나가 점 하나가 됩니다.</p>${PLOT({ x: [0, 28], y: [0, 20], xt: X, yt: Y, xl: '걸음 수', yl: '거리 (m)', w: 620, h: 300, alt: '걸음 수와 거리의 점 네 개' }, [['pts', { p: X.map((x, i) => [x, Y[i]]) }]])}
<p>점 네 개를 직선 하나로 나타낸다면 그 직선의 기울기는 무엇을 뜻할까요?</p>${area('a1', '직선의 기울기가 뜻하는 것')}`);
S_('1-2', '보폭을 바꾸면', '', () => `
<p>한 걸음의 길이를 ${iv('a')} m라고 하면 ${iv('x')}걸음에 ${iv('ax')} m를 갑니다. 막대를 움직여 직선을 점에 맞추어 보세요. 주황색 선은 실제 거리와 예측한 거리의 차이입니다.</p>
${ctl(['r1', `보폭 ${iv('a')} (m)`, .4, .9, .005, .5])}<div data-g></div><div data-v></div>`, { init: el => live(el, ['r1'], a => { el.querySelector('[data-g]').innerHTML = dots(a); el.querySelector('[data-v]').innerHTML = vals([...X.map((x, i) => [`${Y[i]} m의 오차`, fx(Y[i] - a * x, 2)]), ['손실 (제곱의 평균)', fx(L(a), 2)]]); return { r1: a.toFixed(3) }; }) });
S_('1-3', '손실의 그래프', '', () => `
<p>보폭마다 손실을 구해 이으면 골짜기 모양이 됩니다. 점을 골짜기 바닥으로 옮겨 보세요. 주황색 선은 그 자리의 접선입니다.</p>
${ctl(['r2', `보폭 ${iv('a')} (m)`, .1, 1.2, .005, .3])}<div data-g></div><div data-v></div>`, { init: el => live(el, ['r2'], a => { el.querySelector('[data-g]').innerHTML = bowl(a, [['line', { p: [[a - .16, L(a) - .16 * d(a)], [a + .16, L(a) + .16 * d(a)]], c: 'hot' }], ['pts', { p: [[a, L(a)]], c: 'hot', r: 7 }]]); el.querySelector('[data-v]').innerHTML = vals([['손실', fx(L(a), 2)], ['접선의 기울기', fx(d(a), 1)]]); return { r2: a.toFixed(3) }; }) });

const steep = (r, n) => bowl(0, [['line', { p: r.slice(0, n + 1).map(a => [a, L(a)]), c: 'hot' }], ['pts', { p: r.slice(0, n + 1).map(a => [a, L(a)]).filter(v => v[0] > -.05 && v[0] < 1.4 && v[1] < 180), r: 5 }]]);
S_('2-1', '한 걸음씩 내려가기', '', () => `
<p>컴퓨터는 골짜기 전체를 보지 못합니다. 지금 자리의 기울기만 알고 반대쪽으로 조금 움직입니다. ${iv('a')} = 0에서 시작합니다.</p>
<p class="eq">새 ${iv('a')} = ${iv('a')} − ${iv('η')} × (접선의 기울기)</p>
${ctl(['r3', `학습률 ${iv('η')}`, .0002, .0036, .0002, .0004], ['r4', '고친 횟수', 0, 20, 1, 0])}<p class="noprint"><button class="btn w" data-one>한 번 더 고치기</button></p><div data-g></div><div data-v></div>`, { init: el => { let n = 0; live(el, ['r3', 'r4'], (k, m) => { n = m; const r = path(k, 20); el.querySelector('[data-g]').innerHTML = steep(r, m); const a = r[m], far = Math.abs(a) > 1e4; el.querySelector('[data-v]').innerHTML = vals([[`지금 보폭`, far ? '너무 멀어짐' : fx(a, 4)], ['접선의 기울기', far ? '너무 큼' : fx(d(a), 1)], ['손실', far ? '너무 큼' : fx(L(a), 2)]]); return { r3: eta(k), r4: m + '번' }; }); el.querySelector('[data-one]').onclick = () => { if (n < 20) put(el, 'r4', n + 1); }; } });
const RT = [['.0004', '0.0004'], ['.001', '0.0010'], ['.0016', '0.0016'], ['.0028', '0.0028'], ['.0036', '0.0036']];
S_('2-2', '두 학습률 견주기', '', () => `
<p>같은 자리에서 시작해 학습률만 다르게 했습니다. 가로는 고친 횟수, 세로는 손실입니다.</p>
<div class="two lab2"><div><b>검은 선</b>${btns(RT, 'k1')}</div><div><b>주황색 선</b>${btns(RT, 'k2')}</div></div><div data-g></div><div data-t></div>
<p>학습률을 크게 하면 언제나 빨리 내려가나요?</p>${area('b1', '두 학습률을 견준 생각')}`, { init: el => { let a = .0004, b = .001; const go = () => { const A = path(a, 12), B = path(b, 12), y = r => r.map((v, i) => [i, L(v)]); el.querySelector('[data-g]').innerHTML = PLOT({ x: [0, 12.6], y: [0, 180], xt: [2, 4, 6, 8, 10, 12], yt: [50, 100, 150], xl: '횟수', yl: '손실', w: 620, h: 330, alt: '고친 횟수에 따른 손실 두 가지' }, [['line', { p: y(A) }], ['pts', { p: y(A), r: 4 }], ['line', { p: y(B), c: 'hot' }], ['pts', { p: y(B), c: 'hot', r: 4 }]]); el.querySelector('[data-t]').innerHTML = tbl(['고친 횟수', 1, 2, 3, 6, 12], [[A, a], [B, b]].map(([r, k]) => [`손실, ${iv('η')} = ${eta(k)}`, ...[1, 2, 3, 6, 12].map(i => fx(L(r[i]), 2))])); }; seg(el, '.k1', v => { a = +v; go(); }); seg(el, '.k2', v => { b = +v; go(); }); el.querySelectorAll('.k2 button')[1].click(); } });
CL.start();
})();
