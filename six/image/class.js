/* 이미지 복원의 학생 활동 */
(() => {
const { S_, get, set, num, area, pick, tbl, chk, rng } = CL, { grid } = HJ, P = PH;
const fr = (a, b) => `<span class="frac"><b>${a}</b><b>${b}</b></span>`, i = t => `<span class="iv">${t}</span>`, row = (...a) => `<div class="rw">${a.join('')}</div>`, op = t => `<i class="op">${t}</i>`;
const D5 = Array(25).fill(100).map((v, j) => j === 12 ? 190 : v);
const cmp = (a, b, l, r) => `<div class="cmp" data-cmp><img src="img/m/${a}.webp" alt="${l}"><img class="top2" src="img/m/${b}.webp" alt="${r}"><span class="l">${r}</span><span class="r">${l}</span></div><input type="range" data-cr min="0" max="100" value="50" aria-label="두 사진의 경계 옮기기">`;
const cmpInit = el => el.querySelectorAll('[data-cr]').forEach(r => { const c = r.previousElementSibling; r.oninput = () => c.style.setProperty('--c', r.value + '%'); r.oninput(); });

/* 1차시 */
S_('1-1', '달라진 곳 찾기', '', () => `
<p>색종이 사진을 뽑아 다시 찍었습니다. 막대를 움직여 같은 곳을 견주어 보세요.</p>${cmp('aO', 'aS', '원본', '다시 찍은 사진')}
<p>가장 많이 달라진 색종이 한 장을 고르세요.</p>${area('a1', '가장 많이 달라진 색종이')}`, { init: cmpInit });
S_('1-2', '같은 자리의 수 읽기', '', () => `
<p>사진의 한 칸은 빨강(R), 초록(G), 파랑(B) 세 수로 되어 있습니다. 0이면 그 색이 없고 255이면 가장 밝습니다. 한쪽 사진을 누르면 두 사진에서 같은 자리의 수를 함께 읽습니다.</p>
<div class="cvs c2" data-read><figure><canvas data-c="s" class="tap2"></canvas><figcaption>다시 찍은 사진</figcaption></figure><figure><canvas data-c="o" class="tap2"></canvas><figcaption>원본</figcaption></figure></div>
<div class="seg">${[['주황색 종이', 70, 180], ['파란색 종이', 400, 70], ['노란색 종이', 220, 330], ['붉은색 종이', 290, 200]].map(([n, x, y]) => `<button data-xy="${x},${y}">${n}</button>`).join('')}</div><div data-tb></div>
<p>주황색 종이에서 두 사진의 차이가 가장 큰 색은 ${pick('b1', ['빨강', '초록', '파랑'], '주황색 종이의 차이', '빨강')}</p><p>파란색 종이에서 두 사진의 차이가 가장 큰 색은 ${pick('b2', ['빨강', '초록', '파랑'], '파란색 종이의 차이', '초록')}</p>${chk}`, { init: readInit, hint: '단추를 누르면 표에 차이가 나옵니다. 부호를 떼고 가장 큰 수를 찾으세요.' });
S_('1-3', '다시 찍기', '', () => `
<p>우리 사진으로 해 볼 때의 준비입니다. 두 사진을 컬러로 뽑고, 네 모서리가 모두 보이게 찍습니다.</p>
${tbl(['사진', '무엇을 뽑나', '왜 찍나'], [['A', '색종이처럼 색이 넓게 칠해진 사진', '색마다 찍은 값과 원본 값을 짝지어 보정식을 배웁니다.'], ['B', '문구류처럼 색과 무늬가 섞인 사진', 'A에서 배운 식이 다른 사진에도 통하는지 확인합니다.'], ['C', '색종이 사진을 초점이 조금 어긋나게', '흐린 경계를 또렷하게 만드는 데 따로 씁니다.']])}
<p>A와 B를 찍을 때 똑같이 맞추어야 하는 것은 ${pick('c1', ['조명과 거리', '사진의 색'], '똑같이 맞출 것', '조명과 거리')}</p><p>까닭을 쓰세요.</p>${area('c2', '똑같이 맞추는 까닭')}${chk}`, { hint: 'A에서 배운 식을 B에 쓰려면 무엇이 같아야 할까요?' });
/* 2~3차시 */
S_('2-1', '짝지어 점 찍기', '', () => `
<p>다시 찍은 사진의 값을 ${i('x')}, 원본의 값을 ${i('y')}라고 하고 같은 자리끼리 짝짓습니다. 사진을 눌러 여러 색에서 짝을 모으세요.</p><div data-lab="pair"></div>
<p>점들이 직선 하나 위에 정확히 놓이나요? ${pick('e1', ['그렇다', '아니다'], '직선 하나 위에 놓이는가', '아니다')}</p><p>색을 한 가지만 모으면 어떤 문제가 생길까요?</p>${area('e2', '한 가지 색만 모을 때의 문제')}${chk}`, { init: pairInit, hint: '빨강 채널에서 주황색 종이의 점과 붉은색 종이의 점을 견주어 보세요.' });
S_('2-2', '직선 맞추기', '', () => `
<p>직선 ${i('y')} = ${i('a')}${i('x')} + ${i('b')}로 원본 값을 예측합니다. 두 막대를 움직여 점과 직선 사이를 좁혀 보세요. 빨강 채널의 점입니다.</p><div class="two lab2"><div data-g></div><div>
<div class="ctl2"><label>기울기 ${i('a')}${rng('la', .6, 2, .01, 1, '기울기 a')}<output data-oa></output></label><label>절편 ${i('b')}${rng('lb', -40, 80, 1, 0, '절편 b')}<output data-ob></output></label></div><ul class="vals"><li><small>지금 평균제곱오차</small><b data-m></b></li><li><small>가장 작았던 값</small><b data-min></b></li></ul></div></div>
<p>평균제곱오차는 예측이 틀린 만큼을 제곱해 평균한 값입니다. 오차를 그냥 더하지 않고 제곱하는 까닭을 쓰세요.</p>${area('f1', '제곱하는 까닭')}`, { init: lineInit });
S_('2-3', '경사하강법 한 번', '', () => `
<p>막대를 손으로 움직이는 대신, 어느 쪽으로 얼마나 고칠지를 계산으로 정합니다. 연습용 짝 두 개로 한 번만 해 봅니다. 값은 255로 나누어 0과 1 사이로 바꾼 것이고, ${i('a')} = 1, ${i('β')} = 0에서 시작합니다. 학습률 ${i('η')} = 0.3입니다.</p>
${tbl(['짝', `찍은 값 ${i('u')}`, `원본 값 ${i('v')}`, `오차 ${i('e')} = ${i('a')}${i('u')} + ${i('β')} − ${i('v')}`], [['1', '0.2', '0.3', num('g1', -.1, '첫째 오차')], ['2', '0.6', '0.9', num('g2', -.3, '둘째 오차')]])}
<p class="eq">${i('a')} 방향 기울기 = ${fr('2', '2')} × (${i('e')}₁${i('u')}₁ + ${i('e')}₂${i('u')}₂) = ${num('g3', -.2, 'a 방향 기울기')}</p><p class="eq">${i('β')} 방향 기울기 = ${fr('2', '2')} × (${i('e')}₁ + ${i('e')}₂) = ${num('g4', -.4, '베타 방향 기울기')}</p>
<p>두 기울기 모두 고치기 전의 ${i('a')}와 ${i('β')}로 구했습니다. 이제 한꺼번에 고칩니다.</p>
<p class="eq">새 ${i('a')} = 1 − 0.3 × (${i('a')} 방향 기울기) = ${num('g5', 1.06, '새 a')}</p><p class="eq">새 ${i('β')} = 0 − 0.3 × (${i('β')} 방향 기울기) = ${num('g6', .12, '새 베타')}</p>
<p>0부터 255까지의 값에 쓸 절편은 ${i('b')} = 255${i('β')} = ${num('g7', 30.6, '절편 b')}입니다.</p>${chk}<p>고치기 전의 손실은 0.05, 고친 뒤는 0.01088입니다. 한 번 고쳤는데 5분의 1 가까이로 줄었습니다.</p>`, { hint: '기울기가 음수이면 빼기 때문에 계수가 커집니다. 예측이 원본보다 작았으니 키우는 쪽이 맞습니다.' });
S_('2-4', '3,000번 되풀이하기', '', () => `
<p>같은 계산을 채널마다 3,000번 합니다. 학습률과 횟수를 바꾸어 보세요.</p><div data-lab="color"></div>
<p>학습률을 1.00으로 올리면 손실이 ${pick('h1', ['더 빨리 줄어든다', '끝없이 커진다'], '학습률 1의 결과', '끝없이 커진다')}</p>${chk}`, { init: el => LAB.color(el.querySelector('[data-lab]'), { only: 1 }), hint: '학습률 막대를 오른쪽 끝까지 옮겨 보세요.' });
S_('2-5', '문구류 사진에서 배우기', '', () => `
<p>색종이와 같은 때 다시 찍은 문구류 사진입니다. 여기서 짝을 모으면 어떤 식이 나올까요? 자리를 비우고 직접 골라 보세요.</p><div data-lab="color"></div>
<p>어떤 색을 꼭 넣어야 했나요?</p>${area('j1', '꼭 넣은 색')}`, { init: el => LAB.color(el.querySelector('[data-lab]'), { only: 1, ph: 'b' }) });

/* 4~5차시 */
S_('3-1', '가운데와 둘레의 차이', '', () => `
<p>둘레가 모두 100인데 가운데 칸만 190입니다. 가운데를 중심으로 한 3×3칸의 평균을 구하세요.</p>${row(grid(D5, 'p', { w: 5, max: 200, c: 'five5', hot: [6, 7, 8, 11, 12, 13, 16, 17, 18] }))}
<p class="eq">평균 = ${fr('8 × 100 + 190', '9')} = ${num('l1', 110, '평균')}</p><p>가운데 칸은 평균보다 ${num('l2', 80, '가운데와 평균의 차이')}만큼 큽니다. 이 차이를 한 번 더 더하면 190 + 80 = ${num('l3', 270, '보정값')}이고, 화면에는 255까지만 보입니다.</p>
<p>바로 옆 칸은 100 − 110 = −10이므로 100이 ${num('l4', 90, '이웃 칸의 보정값')}으로 바뀝니다. 밝은 칸은 더 밝게, 이웃은 더 어둡게 되었습니다.</p>${chk}`, { hint: '아홉 칸의 합은 990입니다. 가운데 칸도 평균에 들어갑니다.' });
S_('3-2', '필터 하나로 합치기', '', () => `
<p>가운데 값만 남기는 필터 ${i('E')}와 평균을 내는 필터 ${i('A')}를 합칩니다. ${i('K')} = ${i('E')} + ${i('k')}(${i('E')} − ${i('A')})에서 ${i('k')} = 1일 때의 필터를 채우세요. 모든 칸을 9로 나눕니다.</p>
${row(grid([0, 0, 0, 0, 9, 0, 0, 0, 0], 'f', { cap: '9E', sub: '가운데만' }), op('+'), grid([-1, -1, -1, -1, 8, -1, -1, -1, -1], 'f', { cap: '9(E − A)', sub: '가운데 − 평균' }), op('='), `<figure class="g3 f in"><b>9K</b><div style="grid-template-columns:repeat(3,1fr)">${[-1, -1, -1, -1, 17, -1, -1, -1, -1].map((v, j) => `<span>${j === 0 || j === 4 || j === 8 ? num('m' + j, v, `필터 ${Math.floor(j / 3) + 1}행 ${j % 3 + 1}열`) : '−1'}</span>`).join('')}</div><small>모두 9로 나눔</small></figure>`)}
<p>아홉 수를 모두 더해 9로 나누면 계수의 합은 ${num('ms', 1, '계수의 합')}입니다. 그래서 밝기가 고른 곳은 그대로 남습니다.</p>
<p>같은 필터의 나눗수를 9에서 7.5로 바꾸면 합이 ${num('mt', 1.2, '나눗수를 7.5로 바꾼 합')}이 되고, 모두 100인 곳이 ${num('mu', 120, '100이 바뀐 값')}으로 밝아집니다.</p>${chk}`, { hint: '9 ÷ 7.5를 구해 보세요.' });
S_('3-3', '경계에 놓아 보기', '', () => `
<p>경계에서 값이 서서히 변하는 한 줄입니다. 위아래 줄도 똑같습니다. 120과 170에 3×3 필터를 놓습니다.</p>${row(grid([100, 100, 120, 170, 190, 190], 'p', { w: 6, max: 200, c: 'nine', hot: [2, 3] }))}
${tbl(['자리', '3×3의 평균', `${i('k')} = 1의 보정값`], [['120', num('n1', 130, '120의 평균'), num('n2', 110, '120의 보정값')], ['170', num('n3', 160, '170의 평균'), num('n4', 180, '170의 보정값')]])}<p>두 값의 차이는 50에서 ${num('n5', 70, '보정 뒤의 차이')}으로 커집니다.</p>${chk}
<h3>강도를 올리면 계속 좋아질까요?</h3><div class="ctl2"><label>강도 ${i('k')}${rng('nk', 0, 9, 1, 1, '강도 k')}<output data-ok></output></label></div><div data-g></div><p>${i('k')}가 2를 넘으면 어떤 일이 생기는지 쓰세요.</p>${area('n6', '강도가 2를 넘을 때')}`, { init: edgeInit, hint: '세 줄이 똑같으므로 한 줄의 세 값만 평균해도 됩니다.' });
S_('3-4', '흐린 사진에 필터 걸기', '', () => `
<p>초점이 어긋난 사진에 필터를 걸어 봅니다. 하나를 고정하고 다른 하나만 바꿉니다. 필터는 언제나 처음의 흐린 사진에 한 번만 겁니다.</p><div data-lab></div>
<p>크기를 바꿀 때와 강도를 바꿀 때 무엇이 달랐나요?</p>${area('p8', '크기와 강도의 차이')}`, { init: el => LAB.sharp(el.querySelector('[data-lab]')) });

/* 6차시 */
S_('4-1', '우리 사진 정하기', '', () => `
<p>이번에는 우리 사진으로 해 봅니다. 찍기 전에 정할 것을 적어 두세요.</p>${tbl(['정할 것', '우리 모둠'], [['색을 되돌릴 사진', area('r1', '색을 되돌릴 사진')], ['경계를 살릴 사진', area('r2', '경계를 살릴 사진')], ['똑같이 맞출 조건', area('r3', '똑같이 맞출 조건')], ['짝을 모을 색', area('r4', '짝을 모을 색')]])}`);

function readInit(el) {
  (async () => { const S = await P.load('aS'), O = await P.load('aO'), cs = el.querySelector('[data-c="s"]'), co = el.querySelector('[data-c="o"]'), tb = el.querySelector('[data-tb]');
    const sq = (I, x, y) => { const h = 3, r = [0, 0, 0]; let n = 0; for (let j = y - h; j < y + h; j++) for (let k = x - h; k < x + h; k++) { const v = P.at(I, Math.max(0, Math.min(I.w - 1, k)), Math.max(0, Math.min(I.h - 1, j))); r[0] += v[0]; r[1] += v[1]; r[2] += v[2]; n++; } return r.map(v => Math.round(v / n)); };
    const go = (x, y) => { [[cs, S], [co, O]].forEach(([c, I]) => { P.put(c, I); const g = c.getContext('2d'); g.lineWidth = 3; g.strokeStyle = '#fff'; g.strokeRect(x - 9, y - 9, 18, 18); g.lineWidth = 1.5; g.strokeStyle = '#111'; g.strokeRect(x - 11, y - 11, 22, 22); }); const a = sq(S, x, y), b = sq(O, x, y), sw = v => `<i class="sw3" style="background:rgb(${v})"></i>`; tb.innerHTML = tbl(['고른 자리의 평균', '빨강 R', '초록 G', '파랑 B'], [[sw(a) + '다시 찍은 사진', ...a], [sw(b) + '원본', ...b], ['원본 − 찍은 값', ...b.map((v, k) => CL.m(v - a[k]))]]); };
    [cs, co].forEach(c => c.onclick = e => { const b = c.getBoundingClientRect(); go(Math.round((e.clientX - b.left) / b.width * c.width), Math.round((e.clientY - b.top) / b.height * c.height)); }); el.querySelectorAll('[data-xy]').forEach(b => b.onclick = () => go(...b.dataset.xy.split(',').map(Number))); go(70, 180); })();
}
function pairInit(el) {
  (async () => { const S = await P.load('aS'), O = await P.load('aO'), bx = el.querySelector('[data-lab]'); let L = [[70, 180]], ch = 0;
    bx.innerHTML = `<div class="two lab2"><figure><canvas class="tap2"></canvas><figcaption>다시 찍은 사진. 색마다 한두 곳을 누르세요</figcaption></figure><div>${LAB.seg('ch', [[0, '빨강'], [1, '초록'], [2, '파랑']], 0, '채널')}<div data-g></div></div></div><p class="noprint"><button class="btn w" data-all>일곱 색 모두 모으기</button> <button class="btn w" data-clr>비우기</button> <span class="sm" data-n role="status"></span></p>`;
    const c = bx.querySelector('canvas'), draw = () => { P.put(c, S); const g = c.getContext('2d'); L.forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 7, 0, 7); g.lineWidth = 3; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#111'; g.fill(); }); const p = L.map(q => { const a = P.area(S, O, q); return [0, 1].map(k => a.reduce((s, r) => s + r[k][ch], 0) / a.length); }); bx.querySelector('[data-g]').innerHTML = PLOT({ x: [0, 255], y: [0, 265], xt: [100, 200], yt: [100, 200], xl: '찍은 값 x', yl: '원본 값 y', alt: '찍은 값과 원본 값의 짝' }, [['fn', { f: x => x, c: 'dash gray' }], ['pts', { p }]]); bx.querySelector('[data-n]').textContent = `${L.length}곳을 모았습니다. 점선은 두 값이 같을 때의 자리입니다.`; };
    LAB.onseg(bx, 'ch', v => { ch = +v; draw(); }); c.onclick = e => { const b = c.getBoundingClientRect(); L.push([Math.round((e.clientX - b.left) / b.width * c.width), Math.round((e.clientY - b.top) / b.height * c.height)]); draw(); }; bx.querySelector('[data-all]').onclick = () => { L = P.SPOT.a.tr.slice(); draw(); }; bx.querySelector('[data-clr]').onclick = () => { L = []; draw(); }; draw(); })();
}
function lineInit(el) {
  (async () => { const S = await P.load('aS'), O = await P.load('aO'), T = P.pairs(S, O, P.SPOT.a.tr), D = P.SPOT.a.tr.map(q => { const a = P.area(S, O, q); return [0, 1].map(k => a.reduce((s, r) => s + r[k][0], 0) / a.length); }), $ = s => el.querySelector(s); let min = +get('lmin') || Infinity;
    const draw = () => { const a = +$('[data-r="la"]').value, b = +$('[data-r="lb"]').value, m = P.mse(T, [[a, b], [1, 0], [1, 0]]).ch[0]; if (m < min) { min = m; set('lmin', String(m)); } $('[data-oa]').textContent = a.toFixed(2); $('[data-ob]').textContent = CL.m(b); $('[data-m]').textContent = LAB.fx(m, 1); $('[data-min]').textContent = LAB.fx(min, 1); $('[data-g]').innerHTML = PLOT({ x: [0, 255], y: [0, 265], xt: [100, 200], yt: [100, 200], xl: '찍은 값 x', yl: '원본 값 y', h: 320, alt: '점과 직선' }, [...D.map(([x, y]) => ['line', { p: [[x, y], [x, a * x + b]], c: 'hot thin' }]), ['fn', { f: x => a * x + b }], ['pts', { p: D }]]); };
    el.querySelectorAll('[data-r]').forEach(r => r.addEventListener('input', draw)); draw(); })();
}
function edgeInit(el) {
  const r = el.querySelector('[data-r="nk"]'), R = [100, 100, 120, 170, 190, 190], draw = () => { const k = +r.value, v = R.map((d, j) => { const m = (R[Math.max(0, j - 1)] + d + R[Math.min(5, j + 1)]) / 3; return P.clip(d + k * (d - m)); }); el.querySelector('[data-ok]').textContent = k; el.querySelector('[data-g]').innerHTML = PLOT({ x: [0, 7], y: [0, 270], xt: [1, 2, 3, 4, 5, 6], yt: [100, 200, 255], xl: '자리', yl: '값', h: 280, O: 0, alt: `강도 ${k}일 때 한 줄의 값` }, [['line', { p: R.map((d, j) => [j + 1, d]), c: 'dash gray' }], ['line', { p: v.map((d, j) => [j + 1, d]) }], ['pts', { p: v.map((d, j) => [j + 1, d]) }]]) + `<p class="em">왼쪽 ${v[2]}, 오른쪽 ${v[3]}, 차이 ${v[3] - v[2]}. 점선은 필터를 걸기 전입니다.</p>`; }; r.addEventListener('input', draw); draw();
}
})();
