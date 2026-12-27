/* 학생 활동. ?pd=1이면 시간, 발문, 예시 답과 3차시를 함께 보인다. ?embed=1이면 진행 화면에 끼운다 */
window.CL = (() => {
const { P, F, conv, sum, step, relu, m, grid, graph, nline } = HJ, Q0 = new URLSearchParams(location.search), PDON = Q0.get('pd') === '1', EMB = Q0.get('embed') === '1';
const KEY = 'hj-web-1' + (PDON ? '-pd' : '');
let S = {}; try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* 저장이 막힌 브라우저 */ } };
const get = k => S[k] === undefined ? '' : S[k], set = (k, v) => { if (v === '' || v === null) delete S[k]; else S[k] = v; save(); };
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const parse = v => { v = String(v === undefined ? '' : v).replace(/[,\s+]/g, '').replace(/[−–]/g, '-'); return v === '' || isNaN(v) ? null : +v; };

/* 입력칸. A에 답을 두고 「맞추어 보기」에서만 쓴다 */
let A = {}; const lab = l => l ? ` aria-label="${esc(l)}"` : '';
const num = (k, a, l) => { if (a !== undefined) A[k] = { n: a }; return `<input class="n" autocomplete="off" data-k="${k}" value="${esc(get(k))}"${lab(l)}>`; };
const area = (k, l, ph) => `<textarea data-k="${k}"${lab(l)}${ph ? ` placeholder="${esc(ph)}"` : ''}>${esc(get(k))}</textarea>`;
const pick = (k, o, l, a) => { if (a !== undefined) A[k] = { p: a }; return `<span class="pick" role="radiogroup" data-pk="${k}"${lab(l)}>${o.map(v => `<label><input type="radio" name="${k}" value="${esc(v)}"${get(k) === v ? ' checked' : ''}><span>${esc(v)}</span></label>`).join('')}</span>`; };
const tbl = (h, rows, c = '') => `<div class="tw ${c}"><table><thead><tr>${h.map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => i ? `<td>${x}</td>` : `<th scope="row">${x}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const chk = '<div class="chk noprint"><button class="btn" data-act="check">맞추어 보기</button><span class="msg" role="status"></span></div>';
const row = (...a) => `<div class="rw">${a.join('')}</div>`, op = t => `<i class="op">${t}</i>`;
/* 빈칸이 든 필터 표. q는 직접 채울 칸 번호 */
const fill9 = (pre, f, q, cap, sub) => `<figure class="g3 f in"><b>${cap}</b><div style="grid-template-columns:repeat(3,1fr)">${f.map((v, i) => `<span>${q.includes(i) ? num(pre + i, v, `${cap.replace(/<[^>]+>/g, '')} ${Math.floor(i / 3) + 1}행 ${i % 3 + 1}열`) : HJ.pm(v)}</span>`).join('')}</div>${sub ? `<small>${sub}</small>` : ''}</figure>`;

const steps = [], S_ = (id, name, sheet, html, o = {}) => steps.push({ id, name, sheet, html, ...o });
const PH45 = [84, 100, 91, 87, 47, 98, 129, 102, 56, 43, 118, 155, 69, 45, 43, 142, 139, 47, 44, 44], EDGE = 'h03 h12 v03 v12 v21 v31';

/* 1차시 */
S_('1-1', '사진은 수의 표', '1번', () => { A.edges = { s: EDGE }; return `
<p>주황색 상자 안의 밝기입니다. 밝은 흠집과 어두운 바탕이 만나는 곳을 따라 칸과 칸 사이를 눌러 선을 그으세요.</p>
<div class="two edge2"><figure><img src="img/m/part.webp" alt="둥근 자국 아래에 긁힌 흠집이 있는 부품 사진"><figcaption>부품 사진 (흠집 근처)</figcaption></figure>
<div><div class="edges" data-edges></div><input type="hidden" data-k="edges" value="${get('edges')}"><p class="em" role="status">선을 그으면 두 칸의 차이가 나옵니다.</p><p class="noprint"><button class="btn w" data-clr>선 지우기</button></p></div></div>
<p>선을 사이에 둔 두 칸의 수는 차이가 ${pick('e1', ['크다', '작다'], '두 칸의 차이', '크다')}</p>${chk}`; }, { init: edgesInit, hint: '줄마다 큰 수가 작은 수로 뚝 떨어지는 곳을 하나씩 찾고, 위아래로도 이어 보세요.' });
S_('1-2', '합성곱 한 번 계산하기', '2번', () => `
<p>필터를 밝기 표에 겹쳐 놓았습니다. 칸을 하나씩 눌러 곱을 확인한 뒤 결과를 쓰세요.</p><div data-conv></div>
<p>결과 = (50 × 1) + (10 × (−1)) + (0을 곱한 일곱 칸) = ${num('c1', 40, '결과')}</p><p>밝기가 모두 50인 곳에 놓으면 50 − 50 = ${num('c2', 0, '고른 곳의 결과')}</p>${chk}`, { init: el => convInit(el, P.ver, F.one, '밝기', '연습 필터'), hint: '0을 곱한 칸은 모두 0입니다. 가운데 줄의 두 칸만 남습니다.' });
S_('1-3', '필터를 한 칸씩 옮기기', '3번', () => `
<p>막대를 움직이면 필터가 한 칸씩 옮겨 갑니다. 겹친 두 칸에서 왼쪽 − 오른쪽을 구해 쓰세요.</p><div data-slide></div>
<div class="rw six">${[0, 0, 0, 40, 0, 0].map((v, i) => `<label>${i + 1}째 ${num('s' + i, v, `${i + 1}째 차이`)}</label>`).join('')}</div><p>경계가 있는 자리는 ${num('sx', 4, '경계가 있는 자리')}째입니다.</p>${chk}`, { init: slideInit, hint: '두 칸이 같으면 0입니다.' });
S_('1-4', '수직 필터 V', '4번', () => `
<p>왼쪽 열은 더하고, 오른쪽 열은 빼고, 가운데 열은 건너뜁니다. 필터의 가운데 줄을 채우고 값을 구하세요.</p>
${row(grid(P.ver, 'p', { cap: '세로 경계' }), op('×'), fill9('v', F.V, [3, 4, 5], '수직 필터 V'), op('='), `<label class="res">V의 값 ${num('vv', 120, 'V의 값')}</label>`)}<p>V = (왼쪽 열의 합) − (오른쪽 열의 합)</p>${chk}`, { hint: '왼쪽 열의 합은 150, 오른쪽 열의 합은 30입니다.' });
S_('1-5', '수평 필터 H와 기준값', '5번', () => `
<p>V의 행과 열을 바꾸면 윗줄은 더하고 아랫줄은 빼는 필터가 됩니다. 가운데 줄을 채우고, 두 경계에 H를 놓은 값을 구하세요.</p>
${row(fill9('h', F.H, [3, 4, 5], '수평 필터 H'), grid(P.hor, 'p', { cap: '가로 경계에 H' }), grid(P.ver, 'p', { cap: '세로 경계에 H' }))}
<p>가로 경계 ${num('hh', 120, '가로 경계에 H')} &nbsp; 세로 경계 ${num('hv', 0, '세로 경계에 H')}</p>
<h3>얼마나 달라야 경계일까요?</h3><p>왼쪽 두 열이 모두 a, 오른쪽 열이 모두 b이면 V = 3(a − b)입니다. a와 b를 움직여 보세요.</p><div data-ab></div>
<p>|V|가 30 이상인 자리만 경계라고 하면 |a − b|는 ${num('ab1', 10, '두 밝기의 차이')} 이상이어야 합니다.</p>
<p>흠집이 없어도 a와 b는 4까지 다를 수 있습니다. 기준값 T는 「이 값 이상이면 경계」라고 정한 수입니다. 이 무늬를 경계로 잘못 부르지 않으려면 T는 ${num('ab2', 12, '기준값')} 보다 커야 합니다.</p><p>까닭을 쓰세요.</p>${area('ab3', '까닭')}${chk}`, { init: abInit, hint: '무늬에서 나올 수 있는 |V|의 가장 큰 값은 3 × 4입니다.' });
S_('1-6', '엣지 필터 E', '6번', () => `
<p>가운데 c를 네 이웃과 모두 비교합니다.</p><p class="fx">E = (c − u) + (c − d) + (c − l) + (c − r) = ${num('e4', 4, 'c의 횟수')} × c − (u + d + l + r)</p>
<p>이 식을 표로 옮기세요. 식에 나오지 않는 귀퉁이에는 0을 씁니다. 그리고 두 조각에서 E를 구하세요.</p>
${row(`<div class="uv sm">${['', 'u', '', 'l', 'c', 'r', '', 'd', ''].map(x => `<span>${x}</span>`).join('')}</div>`, op('→'), fill9('q', F.E, [0, 2, 4, 6, 8], '엣지 필터 E'), grid(P.flat, 'p', { cap: '① 평탄' }), grid(P.ver, 'p', { cap: '② 세로 경계' }))}
<p>① 4 × 50 − 200 = ${num('ef', 0, '평탄의 E')} &nbsp; ② 4 × 50 − 160 = ${num('ev', 40, '세로 경계의 E')}</p><p>−1과 4가 왜 그 자리에 있는지 내 말로 쓰세요.</p>${area('ew', '−1과 4의 까닭')}${chk}`, { hint: '괄호 네 개에 c가 한 번씩 들어 있습니다.' });
S_('1-7', '샤픈 필터 S', '7번', () => `
<p>원본을 그대로 내는 필터에 엣지 필터를 같은 자리끼리 더합니다. 행렬의 덧셈입니다.</p>
${row(grid(F.id, 'f', { cap: '원본 그대로' }), op('+'), grid(F.E, 'f', { cap: '엣지 필터 E' }), op('='), fill9('sp', F.S, [0, 2, 4, 6, 8], '샤픈 필터 S'))}
<p>세로 경계의 밝은 쪽은 c = 50, E = 40입니다. 샤픈 값은 ${num('sv', 90, '샤픈 값')}이고, 원래보다 더 ${pick('sb', ['밝아진다', '어두워진다'], '샤픈의 결과', '밝아진다')}</p>${chk}`, { hint: '샤픈 값은 c + E입니다.' });
S_('1-8', '블러 필터 B', '8번', () => `
<p>아홉 칸에 모두 1을 놓고 더한 뒤 9로 나눕니다. 가운데만 95이고 둘레 여덟 칸은 50입니다.</p>${row(grid([50, 50, 50, 50, 95, 50, 50, 50, 50], 'p', { cap: '밝은 점' }))}
<p>블러 값 = (8 × 50 + 95) ÷ 9 = ${num('bv', 55, '블러 값')}</p><p>수 아홉 개의 합은 V, H, E가 ${num('b0', 0, 'V, H, E의 합')}, S와 B(÷9)가 ${num('b1', 1, 'S와 B의 합')}입니다. 합이 0이면 고른 곳에서 0, 1이면 원래 밝기가 나옵니다.</p>${chk}`, { hint: '495를 9로 나눕니다.' });
S_('1-9', '반응표', '9번', () => { const R = [['① 평탄', 'flat', ''], ['② 세로 경계', 'ver', 'vh'], ['③ 가로 경계', 'hor', ''], ['④ 찍힘', 'dot', '']], C = ['V', 'H', 'E'], g = { flat: 'VHE', ver: 'VH', hor: '', dot: '' }; return `
<p>먼저 0, 양수, 음수 가운데 무엇일지 말해 보고 남은 칸을 채우세요.</p>${row(...R.map(r => grid(P[r[1]], 'p', { cap: r[0] })))}
${tbl(['밝기 모양', '수직 V', '수평 H', '엣지 E'], R.map(r => [r[0], ...C.map(c => { const v = conv(P[r[1]], F[c]); return g[r[1]].includes(c) ? m(v) : num(`r${r[1]}${c}`, v, `${r[0]}의 ${c}`); })]))}
<p>④ 찍힘은 V와 H로는 찾지 못하고 E로만 찾습니다. 왜 그럴까요?</p>${area('rw', '찍힘을 E로만 찾는 까닭')}${chk}`; }, { hint: 'V와 H는 가운데 칸에 0을 곱합니다.' });
S_('1-10', '대각선 필터 만들기', '10번', () => `
<p>세로선 필터와 가로선 필터에서 규칙을 찾아 ＼ 방향의 필터를 완성하세요.</p>${row(grid(F.sero, 'f', { cap: '세로선 필터' }), grid(F.garo, 'f', { cap: '가로선 필터' }), fill9('d', F.diag, [0, 4, 8], '대각선 ＼ 필터'))}
${row(grid(P.crack, 'p', { cap: '금이 간 조각' }), grid(P.hor, 'p', { cap: '가로 경계' }))}
<p>금이 간 조각 ${num('dc', -240, '금이 간 조각의 값')} &nbsp; 가로 경계 ${num('dh', 0, '가로 경계의 값')}</p><p>가로줄마다 수를 더하면 ${num('ds', 0, '가로줄의 합')}입니다. 이 필터가 가로 경계에 0을 내는 까닭을 쓰세요.</p>${area('dw', '0이 되는 까닭')}${chk}`, { hint: '선이 지나는 세 칸에는 2, 나머지에는 −1을 놓습니다.' });
S_('1-11', '필터를 한눈에', '11번', () => { const W = ['세로', '가로', '윗줄', '아랫줄', '왼쪽 열', '네 이웃', '찍힘']; const sel = (k, a) => { A[k] = { s: a }; return `<select data-k="${k}" aria-label="빈칸"><option value="">고르기</option>${W.map(w => `<option${get(k) === w ? ' selected' : ''}>${w}</option>`).join('')}</select>`; }; return `
<p>수직 필터 V는 왼쪽 열과 오른쪽 열을 비교해 ${sel('k1', '세로')} 경계를 찾습니다.</p><p>수평 필터 H는 ${sel('k2', '윗줄')}과 ${sel('k3', '아랫줄')}을 비교해 가로 경계를 찾습니다.</p><p>엣지 필터 E는 가운데와 ${sel('k4', '네 이웃')}을 비교해 모든 방향의 경계와 ${sel('k5', '찍힘')}을 찾습니다.</p>${(['k2', 'k3'].forEach((k, i) => { const ho = ['k3', 'k2'][i]; A[k] = { f: x => ['윗줄', '아랫줄'].includes(x) && x !== get(ho), v: ['윗줄', '아랫줄'][i] }; }), chk)}`; }, {});

/* 2차시 */
const SP = [['A', '긁힌 흠집', 1], ['B', '둥근 자국', 0], ['C', '찍힌 흠집', 1], ['D', '표면 무늬', 0]], cap = (n, t, b) => `${n} ${t} <em class="${b ? 'bad' : ''}">${b ? '흠집' : '정상'}</em>`;
const OXN = ['○', '거짓 경보', '놓침'], real = b => b ? '흠집' : '정상', miss = (b, s) => b === s ? '○' : s ? '거짓 경보' : '놓침';
S_('2-1', '사진 먼저 보기', '1번', () => `
<p>두 사진의 같은 자리 세 곳을 A, B, D로 표시했습니다. 검사하려고 정한 이런 작은 자리를 스팟이라고 합니다.</p>
<div class="two"><figure><img src="img/m/ga2.webp" alt="사진 가의 주황색 상자 안을 확대한 사진"><figcaption>사진 가</figcaption></figure><figure><img src="img/m/na2.webp" alt="사진 나의 주황색 상자 안을 확대한 사진"><figcaption>사진 나</figcaption></figure></div>
<p>모양이 다른 스팟 ${pick('p1', ['A', 'B', 'D'], '모양이 다른 스팟', 'A')}</p><p>흠집이 있는 부품은 사진 ${pick('p2', ['가', '나'], '흠집이 있는 부품', '나')}</p><p>둥근 자국 B는 ${pick('p3', ['흠집', '원래 있는 모양'], '둥근 자국 B', '원래 있는 모양')}. 그렇게 생각한 까닭도 쓰세요.</p>${area('p4', '까닭')}${chk}`, { hint: 'B가 있는 자리를 사진 가와 사진 나에서 번갈아 보세요.' });
S_('2-2', '스팟의 필터 값', '2번', () => `
${row(...SP.map(s => grid(P[s[0]], 'p', { cap: cap(...s) })))}
${tbl(['스팟', '실제', '수직 V', '엣지 E'], SP.map(([n, t, b]) => [`${n} ${t}`, real(b), ...['V', 'E'].map(f => n === 'A' ? m(conv(P.A, F[f])) : num(`z${n}${f}`, conv(P[n], F[f]), `${n}의 ${f}`))]))}
<p>V가 0을 낸 흠집은 ${pick('y1', ['A', 'C'], 'V가 0을 낸 흠집', 'C')}, E가 음수를 낸 흠집은 ${pick('y2', ['A', 'C'], 'E가 음수를 낸 흠집', 'C')}입니다. 이 흠집은 가운데가 둘레보다 ${pick('y3', ['밝다', '어둡다'], '가운데의 밝기', '어둡다')}</p>${chk}`, { hint: '음수가 나오면 음수 그대로 씁니다. D의 E는 4 × 52 − 200입니다.' });
S_('2-3', '계단 함수와 ReLU', '3번', () => { const Z = [8, 30, 50, 100]; return `
<p>기준값은 T = 30입니다. 표를 채우고 활동지에 두 그래프를 그리세요.</p>
${tbl(['z', '−20', ...Z.map(m)], [['step(z)', '0', ...Z.map(z => num('st' + z, step(z, 30), `step(${z})`))], ['ReLU(z − 30)', '0', ...Z.map(z => num('re' + z, relu(z, 30), `z가 ${z}일 때 ReLU`))]])}
<p>두 함수가 모두 0을 내는 z의 범위는 z &lt; ${num('g1', 30, 'z의 범위')}입니다.</p><p>50과 100을 구별하는 함수는 ${pick('g2', ['계단 함수', 'ReLU'], '50과 100을 구별하는 함수', 'ReLU')}</p><p>y = ReLU(z − 30)의 그래프는 y = ReLU(z)의 그래프를 z축의 방향으로 ${num('g3', 30, '평행이동')}만큼 평행이동한 것입니다.</p>${chk}<div data-gr></div>`; }, { after: graphInit, hint: 'T 이상이면 재검이므로 step(30)은 1입니다. 넘은 양은 30 − 30입니다.' });
S_('2-4', '판정하고 실수 찾기', '4번', () => { const T = 30, z = n => conv(P[n], F.E); return `
<p>기준값 T = 30, 1이면 재검, 0이면 통과입니다. 정상인데 재검이면 거짓 경보, 흠집인데 통과면 놓침입니다.</p>
${tbl(['스팟', '실제', 'E의 값', 'step', 'ReLU', '판정', '맞으면 ○'], SP.map(([n, t, b]) => { const s = step(z(n), T), a = n === 'A'; return [`${n} ${t}`, real(b), m(z(n)), a ? s : num('t' + n, s, `${n}의 step`), a ? relu(z(n), T) : num('u' + n, relu(z(n), T), `${n}의 ReLU`), a ? '재검' : pick('j' + n, ['재검', '통과'], `${n}의 판정`, s ? '재검' : '통과'), a ? '○' : pick('w' + n, OXN, `${n}의 결과`, miss(b, s))]; }), 'wide')}
<p>흠집 C를 놓친 까닭을 z의 부호로 설명하세요.</p>${area('cw', 'C를 놓친 까닭')}
<h3>부호를 뒤집은 필터 −E를 하나 더</h3>
${tbl(['스팟', 'z', 'ReLU(z − 30)', '−z', 'ReLU(−z − 30)', '두 출력의 합'], [['A 긁힌 흠집', '40', '10', '−40', '0', '10'], ...['C', 'D'].map(n => { const v = z(n); return [`${n} ${n === 'C' ? '찍힌 흠집' : '표면 무늬'}`, m(v), num('a1' + n, relu(v, T), `${n}의 ReLU`), num('a2' + n, -v, `${n}의 −z`), num('a3' + n, relu(-v, T), `${n}의 −z의 ReLU`), num('a4' + n, relu(v, T) + relu(-v, T), `${n}의 합`)]; })])}
<p>−E까지 쓰면 C의 판정은 ${pick('m1', ['통과', '재검'], 'C의 판정', '재검')} 남은 실수는 스팟 ${pick('m2', ['A', 'B', 'D'], '남은 실수의 스팟', 'B')}의 ${pick('m3', ['거짓 경보', '놓침'], '남은 실수', '거짓 경보')}</p>${chk}`; }, { hint: '「실제」 칸을 먼저 보고, 판정과 견주어 실수의 이름을 고르세요.' });
S_('2-5', '기준값의 범위', '5번', () => `
<p>부호를 뗀 |E|로 판정합니다. 막대로 T를 옮기며 거짓 경보와 놓침이 몇 개인지 보세요.</p><div data-tl></div>
<p>흠집 A, C가 모두 재검이려면 T ≤ ${num('n1', 40, 'T의 위쪽 끝')}, 정상 B, D가 모두 통과이려면 T > ${num('n2', 40, 'T의 아래쪽 끝')}</p><p>그런 T는 ${pick('n3', ['있다', '없다'], 'T가 있는지', '없다')}</p>
<p>정상의 가장 큰 |z|를 M, 흠집의 가장 작은 |z|를 m이라 하면 거짓 경보와 놓침이 모두 0인 범위는 ${pick('n4', ['M < T ≤ m', 'M ≤ T < m', 'm < T ≤ M'], '기준값의 범위', 'M < T ≤ m')}</p><p>이런 T가 있으려면 M이 m보다 ${pick('n5', ['작아야', '크거나 같아야'], 'M과 m의 크기', '작아야')} 합니다.</p>
<p>T나 함수를 어떻게 바꾸어도 A와 B의 출력이 같은 까닭을 「함수」라는 낱말을 넣어 설명하세요.</p>${area('n6', 'A와 B의 출력이 같은 까닭')}${chk}`, { init: el => tline(el, 't25', [['A', 40, 1], ['B', 40, 0], ['C', 160, 1], ['D', 8, 0]], 30), hint: 'T 이상이면 재검입니다. T = 40일 때 A와 B가 각각 어떻게 되는지 막대로 확인하세요.' });
S_('2-6', '무엇을 바꿀까', '6번', () => `
<p>하나씩 바꾼다면 A와 B를 가를 수 있을까요?</p>
${tbl(['바꿀 것', '가를 수 있을까', '까닭'], [['기준값 T', '×', 'o1'], ['활성화 함수', '×', 'o2'], ['필터', '×', 'o3'], ['보는 범위나 견줄 대상', '○', 'o4']].map(([a, b, k]) => [a, pick(k, ['○', '×'], a, b), `<input class="t" autocomplete="off" data-k="${k}w" value="${esc(get(k + 'w'))}" aria-label="${a}의 까닭">`]))}
<p>가장 좋다고 생각하는 방법 하나를 골라, 새로 필요한 정보가 무엇인지 함께 쓰세요.</p>${area('o5', '방법과 새로 필요한 정보')}${chk}`, { hint: 'A와 B는 3×3 밝기 표가 똑같습니다. 입력이 같으면 무엇이 같을까요?' });
const S2 = [['P', '', 1], ['Q', '', 0], ['R', '', 1], ['S', '', 0]], z2 = n => conv(P[n + '2'], F.E);
S_('2-7', '배운 것 확인하기', '2차시 ② 문항 1~4', () => `
<p>다른 부품의 스팟입니다. 기준값은 T = 50입니다. 그래프와 까닭은 활동지에 씁니다.</p>${row(...S2.map(s => grid(P[s[0] + '2'], 'p', { cap: cap(s[0], '', s[2]) })))}
${tbl(['스팟', '실제', 'E의 값', 'step', '판정', '맞으면 ○'], S2.map(([n, , b]) => { const s = step(z2(n), 50), a = n === 'P'; return [n, real(b), a ? '160' : num('zz' + n, z2(n), `${n}의 E`), a ? 1 : num('zs' + n, s, `${n}의 step`), a ? '재검' : pick('zj' + n, ['재검', '통과'], `${n}의 판정`, s ? '재검' : '통과'), a ? '○' : pick('zw' + n, OXN, `${n}의 결과`, miss(b, s))]; }), 'wide')}
<p>V로 P를 검사하면 ${num('zv', 0, 'P의 V')}입니다.</p>
${tbl(['z', '−30', '20', '50', '80', '130'], [['step(z)', ...[-30, 20, 50, 80, 130].map(z => num('ys' + z, step(z, 50), `step(${z})`))], ['ReLU(z − 50)', ...[-30, 20, 50, 80, 130].map(z => num('yr' + z, relu(z, 50), `z가 ${z}일 때 ReLU`))]])}
<p>놓친 스팟을 −E로 다시 판정하면 −z = ${num('zn', 80, '−z')}이므로 ${pick('znj', ['통과', '재검'], '다시 판정', '재검')}</p><p>|E|로 판정할 때 실수가 없는 범위는 ${num('zl', 40, '범위의 아래쪽')} &lt; T ≤ ${num('zu', 80, '범위의 위쪽')}</p>${chk}`, { hint: 'E = 4 × 가운데 − (네 이웃의 합)입니다. 부호를 빠뜨리지 않았는지 보세요.' });

/* 직접 움직이는 것들 */
function edgesInit(el) {
  const box = el.querySelector('[data-edges]'), inp = el.querySelector('[data-k=edges]'), msg = el.querySelector('.em'), on = new Set(get('edges').split(' ').filter(Boolean));
  const draw = () => { box.innerHTML = PH45.map(v => `<span style="${HJ.tone(v, 160)}">${v}</span>`).join('') + PH45.map((v, i) => { const r = Math.floor(i / 5), c = i % 5, o = []; if (c < 4) o.push(['v' + r + c, v, PH45[i + 1], `left:${(c + 1) * 20}%;top:${r * 25}%`]); if (r < 3) o.push(['h' + r + c, v, PH45[i + 5], `left:${c * 20}%;top:${(r + 1) * 25}%`]); return o.map(([k, a, b, s]) => `<button class="${k[0]}" data-e="${k}" data-ab="${a},${b}" style="${s}" aria-pressed="${on.has(k)}" aria-label="${a}과 ${b} 사이"></button>`).join(''); }).join(''); };
  const keep = () => { const v = [...on].sort().join(' '); set('edges', v); inp.value = v; };
  box.onclick = e => { const b = e.target.closest('[data-e]'); if (!b) return; const k = b.dataset.e, [x, y] = b.dataset.ab.split(','); if (on.has(k)) on.delete(k); else on.add(k); b.setAttribute('aria-pressed', on.has(k)); keep(); msg.textContent = `${x}과 ${y}의 차이는 ${Math.abs(x - y)}`; };
  el.querySelector('[data-clr]').onclick = () => { on.clear(); keep(); draw(); msg.textContent = '선을 모두 지웠습니다.'; }; draw();
}
function convInit(el, p, f, a, b) {
  const box = el.querySelector('[data-conv]'), seen = new Set(); let last = -1;
  const draw = () => { const s = [...seen].reduce((t, i) => t + p[i] * f[i], 0); box.innerHTML = row(grid(p, 'p', { cap: a, hot: last >= 0 ? [last] : [] }), op('×'), grid(f, 'f', { cap: b, hot: last >= 0 ? [last] : [] }), op('→'), `<figure class="g3 tap"><b>곱을 눌러 보기</b><div style="grid-template-columns:repeat(3,1fr)">${p.map((v, i) => `<button data-i="${i}" aria-label="${Math.floor(i / 3) + 1}행 ${i % 3 + 1}열의 곱">${seen.has(i) ? m(v * f[i]) : ''}</button>`).join('')}</div></figure>`) + `<p class="em" role="status">${last >= 0 ? `${p[last]} × ${f[last] < 0 ? `(${m(f[last])})` : f[last]} = ${m(p[last] * f[last])}. ` : ''}${seen.size === 9 ? '아홉 칸을 모두 보았습니다. 이제 더해 보세요.' : `아홉 칸 가운데 ${seen.size}칸을 보았습니다.`}</p>`; };
  box.onclick = e => { const t = e.target.closest('[data-i]'); if (!t) return; last = +t.dataset.i; seen.add(last); draw(); box.querySelector(`[data-i="${last}"]`).focus({ preventScroll: true }); }; draw();
}
function slideInit(el) {
  const box = el.querySelector('[data-slide]'), L = [50, 50, 50, 50, 10, 10, 10]; box.innerHTML = `<div class="strip2"></div><input type="range" min="0" max="5" value="0" aria-label="필터의 자리"><p class="em" role="status"></p>`; const r = box.querySelector('input');
  const draw = () => { const i = +r.value; box.querySelector('.strip2').innerHTML = grid(L, 'p', { w: 7, hot: [i, i + 1] }); box.querySelector('.em').textContent = `${i + 1}째 자리: ${L[i]} − ${L[i + 1]}`; }; r.oninput = draw; draw();
}
function abInit(el) {
  const box = el.querySelector('[data-ab]'); box.innerHTML = `<div class="two ab"><div data-g></div><div><label>a <input type="range" min="0" max="100" value="52" data-a aria-label="왼쪽 두 열의 밝기 a"></label><label>b <input type="range" min="0" max="100" value="48" data-b aria-label="오른쪽 열의 밝기 b"></label><p class="em" role="status"></p></div></div>`;
  const a = box.querySelector('[data-a]'), b = box.querySelector('[data-b]'), draw = () => { const x = +a.value, y = +b.value; box.querySelector('[data-g]').innerHTML = grid([x, x, y, x, x, y, x, x, y], 'p'); box.querySelector('.em').innerHTML = `a − b = ${m(x - y)}, V = ${m(3 * (x - y))}. 기준값 T = 30이면 <b>${Math.abs(3 * (x - y)) >= 30 ? '경계' : '경계가 아님'}</b>`; }; a.oninput = b.oninput = draw; draw();
}
function graphInit(el) {
  const box = el.querySelector('[data-gr]'); if (!box) return; box.innerHTML = `<h3>그래프 확인하기</h3><div class="two"><label>z <input type="range" min="-40" max="110" value="50" data-z aria-label="입력 z"></label><label>T <input type="range" min="0" max="80" value="30" data-t aria-label="기준값 T"></label></div><p class="em" role="status"></p><div class="two" data-g></div>`;
  const z = box.querySelector('[data-z]'), t = box.querySelector('[data-t]'), draw = () => { const v = +z.value, T = +t.value; box.querySelector('[data-g]').innerHTML = `<figure>${graph('step', T, { pts: [['', v]] })}<figcaption>y = step(z)</figcaption></figure><figure>${graph('relu', T, { pts: [['', v]] })}<figcaption>y = ReLU(z − ${T})</figcaption></figure>`; box.querySelector('.em').textContent = `z = ${m(v)}, T = ${T}일 때 step은 ${step(v, T)}, ReLU는 ${relu(v, T)}`; }; z.oninput = t.oninput = draw; draw();
}
function tline(el, key, pts, T0) {
  const box = el.querySelector('[data-tl]'); box.innerHTML = `<div data-n></div><input type="range" min="0" max="180" value="${get(key) || T0}" aria-label="기준값 T"><p class="em" role="status"></p>`; const r = box.querySelector('input');
  const draw = () => { const T = +r.value, f = pts.filter(p => !p[2] && p[1] >= T).map(p => p[0]), s = pts.filter(p => p[2] && p[1] < T).map(p => p[0]); box.querySelector('[data-n]').innerHTML = nline(pts, { T, h: 160 }); box.querySelector('.em').innerHTML = `T = ${T}. 거짓 경보 <b>${f.length}</b>개${f.length ? ` (${f.join(', ')})` : ''}, 놓침 <b>${s.length}</b>개${s.length ? ` (${s.join(', ')})` : ''}`; }; r.oninput = () => { set(key, r.value); draw(); }; draw();
}

/* 맞추어 보기 */
const good = (k, a) => { const v = get(k); if (a.n !== undefined) return parse(v) === a.n || (parse(v) === 0 && a.n === 0); if (a.s !== undefined) return String(v).trim() === a.s; if (a.f) return a.f(v); return v === a.p; };
function check(el, st) {
  if (st.pre) st.pre(A); let n = 0, ok = 0, empty = 0;
  el.querySelectorAll('[data-k],[data-pk]').forEach(i => { const k = i.dataset.k || i.dataset.pk, a = A[k]; if (!a) return; n++; const base = i.className.replace(/ ?\b(ok|no)\b/g, ''); if (get(k) === '') { empty++; i.className = base; return; } const g = good(k, a); if (g) ok++; i.className = base + (g ? ' ok' : ' no'); if (k === 'edges') el.querySelector('.edges').className = 'edges ' + (g ? 'ok' : 'no'); });
  const q = el.querySelector('.chk .msg'), all = ok === n, bad = n - ok - empty; q.className = 'msg ' + (all ? 'good' : bad ? 'bad' : ''); q.textContent = all ? '모두 맞습니다.' : `${n}칸 가운데 ${ok}칸이 맞습니다.${empty ? ` 빈칸이 ${empty}칸 있습니다.` : ''}${bad ? ' 빨간 밑줄이 있는 곳을 다시 보세요.' : ''}`;
  if (all) set('ok_' + st.id, '1'); else st.miss = (st.miss || 0) + 1; if (all && st.after) st.after(el);
  let h = el.querySelector('.hint'); if (!all && st.miss > 1 && st.hint && !h) { h = document.createElement('p'); h.className = 'hint'; h.textContent = '힌트. ' + st.hint; el.querySelector('.chk').after(h); }
}
const fill = (el, st) => { if (st.pre) st.pre(A, 1); Object.entries(A).forEach(([k, a]) => { if (el.querySelector(`[data-k="${k}"],[data-pk="${k}"]`)) set(k, a.n !== undefined ? m(a.n) : a.s !== undefined ? a.s : a.v !== undefined ? a.v : a.p); }); show(st.id, 1); const e = document.querySelector('#step .step'); if (e.querySelector('.chk')) check(e, st); };
function pd(st) { const D = window.PD; if (EMB || !PDON || !D) return ''; const r = D.lessons.filter(l => !l.exam).flatMap(l => l.rows.map(r => ({ ...r, l: l.name }))).filter(r => r.ids.includes(st.id)), a = D.ans[st.id]; if (!r.length && !a) return ''; return `<aside class="pd noprint"><h3>수업에서는</h3>${r.map(r => `<dl><dt>시간</dt><dd>${r.l} ${r.f}~${r.t}분</dd><dt>발문</dt><dd>${r.ask}</dd>${r.expect ? `<dt>예상 반응</dt><dd>${r.expect}</dd>` : ''}${r.hint ? `<dt>막힐 때</dt><dd>${r.hint}</dd>` : ''}</dl>`).join('<hr>')}${a ? `<details><summary>예시 답 보기</summary><div class="ans">${a}</div></details>` : ''}${/chk/.test(st.html()) ? '<p><button class="btn w" data-act="fill">계산 답 채우기</button></p>' : ''}</aside>`; }

function bind(el, st) {
  el.querySelectorAll('[data-k]').forEach(i => i.addEventListener('input', () => { set(i.dataset.k, i.value.trim() === '' ? '' : i.value); i.className = i.className.replace(/ ?\b(ok|no)\b/g, ''); }));
  el.querySelectorAll('.pick input[type=radio]').forEach(i => i.addEventListener('change', () => { set(i.name, i.value); i.closest('.pick').className = 'pick'; }));
  el.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b) return; if (b.dataset.act === 'check') check(el, st); if (b.dataset.act === 'fill') fill(el, st); });
  if (st.init) st.init(el); if (st.after && get('ok_' + st.id)) st.after(el);
}
const body = st => `<div class="step" data-id="${st.id}"><div class="band"><h2>${st.name}</h2><small>활동지 ${st.sheet}</small></div>${pd(st)}${st.html()}</div>`;
function show(id, keep) {
  const box = document.getElementById('step'), i = steps.findIndex(s => s.id === id), t = id[0]; A = {}; document.body.dataset.ch = t;
  const tabs = [['1', '1차시 필터'], ['2', '2차시 판정'], ...(steps.some(s => s.id[0] === '3') ? [['3', '3차시 두 필터']] : []), ['r', '내 기록']];
  document.getElementById('tabs').innerHTML = tabs.map(([k, n]) => `<button data-go="${k === 'r' ? 'r' : steps.find(s => s.id[0] === k).id}" aria-current="${k === t}">${n}</button>`).join('');
  document.getElementById('nums').innerHTML = steps.filter(s => s.id[0] === t).map(s => `<li><button data-go="${s.id}" aria-current="${s.id === id}">${s.name}${get('ok_' + s.id) ? ' ✓' : ''}</button></li>`).join('');
  if (i < 0) {
    const used = steps.filter(s => [...s.html().matchAll(/(?:data-k|data-pk)="([^"]+)"/g)].some(x => get(x[1]) !== ''));
    box.innerHTML = `<div class="band noprint"><h2>내 기록</h2></div><p class="noprint">쓴 내용은 이 기기에만 있습니다. 종이로 내거나 PDF로 저장하려면 인쇄를 누르세요.</p><p class="noprint"><button class="btn" id="prt">인쇄하기</button> <button class="btn w" id="clr">모두 지우기</button></p>${used.length ? used.map(body).join('') : '<p>아직 쓴 내용이 없습니다.</p>'}`;
    box.querySelectorAll('.step').forEach(e => { bind(e, steps.find(s => s.id === e.dataset.id)); e.querySelectorAll('.pd,.chk').forEach(x => x.remove()); });
    document.getElementById('prt').onclick = () => print(); document.getElementById('clr').onclick = () => { if (confirm('이 기기에 쓴 내용을 모두 지웁니다. 되돌릴 수 없습니다.')) { S = {}; save(); show('1-1'); } };
  } else {
    const st = steps[i], p = steps[i - 1], n = steps[i + 1]; box.innerHTML = body(st) + `<div class="move">${p ? `<button class="btn w" data-go="${p.id}">이전 활동</button>` : '<span></span>'}${n ? `<button class="btn" data-go="${n.id}">다음 활동</button>` : '<button class="btn" data-go="r">내 기록 보기</button>'}</div>`; bind(box.querySelector('.step'), st);
  }
  if (location.hash.slice(1) !== id) history[keep === 2 ? 'replaceState' : 'pushState'](null, '', '#' + id); if (!keep) scrollTo(0, 0);
}
document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b && b.closest('.top,.nums,.move')) show(b.dataset.go); });
function start() {
  if (EMB) { document.body.classList.add('embed');
    addEventListener('keydown', e => { const f = /INPUT|TEXTAREA|SELECT/.test(e.target.tagName), c = { PageDown: 'next', PageUp: 'prev', ArrowRight: f ? '' : 'next', ArrowLeft: f ? '' : 'prev' }[e.key]; if (c) { e.preventDefault(); parent.postMessage({ hj: c }, '*'); } });
    addEventListener('message', e => { if (e.source === parent && e.data && e.data.hj === 'fill') { const el = document.querySelector('.step'); if (el) fill(el, steps.find(s => s.id === el.dataset.id)); } }); }
  const go = () => { const h = location.hash.slice(1); show(steps.some(s => s.id === h) || h === 'r' ? h : steps[0].id, 2); }; addEventListener('popstate', go); go();
  if (EMB) { /* 끼운 화면에서 아래가 더 있으면 알린다 */
    const dn = document.createElement('button'); dn.className = 'btn dn noprint'; dn.textContent = '아래로 더 있습니다'; dn.onclick = () => scrollBy({ top: innerHeight * .7, behavior: 'smooth' }); document.body.append(dn);
    const see = () => { dn.hidden = document.documentElement.scrollHeight - scrollY - innerHeight < 60; }; addEventListener('scroll', see); addEventListener('resize', see); new ResizeObserver(see).observe(document.body); see(); }
}
return { S_, get, set, num, area, pick, tbl, chk, row, op, fill9, parse, esc, start, PDON, steps, real, miss, OXN, cap, A: () => A };
})();
