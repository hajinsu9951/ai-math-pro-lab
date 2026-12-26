/* 학생 활동과 연수용 활동. ?pd=1이면 시간, 발문, 예시 답을 함께 보인다 */
(() => {
const C = Calc, D = Data, PDON = new URLSearchParams(location.search).get('pd') === '1', EMB = new URLSearchParams(location.search).get('embed') === '1';
const KEY = 'rain-web-1' + (PDON ? '-pd' : '');
let S = {}; try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* 저장이 막힌 브라우저 */ } };
const get = k => S[k] === undefined ? '' : S[k], set = (k, v) => { if (v === '' || v === null) delete S[k]; else S[k] = v; save(); };
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const LOG = () => get('log') !== '아직', KIND = () => LOG() ? 'log' : 'ratio', IDFN = () => LOG() ? 'IDF' : 'N ÷ DF';
const R = C.table(D.docs, D.words), by = Object.fromEntries(R.map(r => [r.w, r]));
const f3 = x => C.fix(x), idf = d => C.idf(8, d, KIND()), ti = (w, g) => by[w].tf[g] * idf(by[w].df);

/* 입력칸. A에 답을 두고 「맞추어 보기」에서만 쓴다 */
let A = {};
const lab = l => l ? ` aria-label="${esc(l)}"` : '';
const num = (k, a, l, tol) => { if (a !== undefined) A[k] = { n: a, t: tol || (Number.isInteger(a) ? 1e-6 : 0.0016) }; return `<input class="n" inputmode="decimal" autocomplete="off" data-k="${k}" value="${esc(get(k))}"${lab(l)}>`; };
const word = (k, a, l) => { A[k] = { s: a }; return `<input class="n" style="width:7.5em" autocomplete="off" data-k="${k}" value="${esc(get(k))}"${lab(l)}>`; };
const txt = (k, l, ph) => `<input class="t" autocomplete="off" data-k="${k}" value="${esc(get(k))}"${lab(l)}${ph ? ` placeholder="${esc(ph)}"` : ''}>`;
const area = (k, l, ph) => `<textarea data-k="${k}"${lab(l)}${ph ? ` placeholder="${esc(ph)}"` : ''}>${esc(get(k))}</textarea>`;
const pick = (k, o, l, a) => { if (a !== undefined) A[k] = { p: [].concat(a) }; return `<span class="pick" role="radiogroup" data-pk="${k}"${lab(l)}>${o.map(v => `<label><input type="radio" name="${k}" value="${esc(v)}"${get(k) === v ? ' checked' : ''}><span>${esc(v)}</span></label>`).join('')}</span>`; };
const OX = (k, l, a) => pick(k, ['○', '×'], l, a);
const tbl = (h, rows, c = '') => `<div class="tw ${c}"><table><thead><tr>${h.map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => i ? `<td>${x}</td>` : `<th scope="row">${x}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const chk = '<div class="chk noprint"><button class="btn" data-act="check">맞추어 보기</button><span class="msg" role="status"></span></div>';
const doc = (d, i) => `<div class="doc"><b>${d.id}</b>${d.text}</div>`;
const docs = (a, b) => `<div class="docs">${D.docs.slice(a, b).map(doc).join('')}</div>`;
const link = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
const code = () => { const g = get('guess'), c = D.causes.map((_, i) => ({ 자연: 1, 기술: 2, 제도: 3 }[get('c' + i)] || 0)); return (g === '' ? '--' : String(Math.round(g * 100)).padStart(2, '0')) + '-' + c.join(''); };

/* 두 묶음의 화살표. 각만 정확하고 길이는 같게 그린다 */
const arrows = list => `<svg viewBox="0 0 ${list.length * 230} 190" role="img" aria-label="${list.map(x => x[0] + ' 각 약 ' + Math.round(C.deg(x[1])) + '도').join(', ')}"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z"/></marker></defs>${list.map(([t, c], i) => { const x = 30 + i * 230, y = 160, a = C.deg(c) * Math.PI / 180, ex = x + 130 * Math.cos(a), ey = y - 130 * Math.sin(a); return `<g stroke="#111" fill="none" stroke-width="1.8"><path d="M${x} ${y}H${x + 130}" marker-end="url(#ah)"/><path d="M${x} ${y}L${ex} ${ey}" marker-end="url(#ah)"/><path stroke-width="1" d="M${x + 28} ${y}A28 28 0 0 0 ${x + 28 * Math.cos(a)} ${y - 28 * Math.sin(a)}"/></g><text x="${x + 136}" y="${y + 5}">기사</text><text x="${ex + 6}" y="${ey + 4}">논문</text><text x="${x + 36}" y="${y - 12}">약 ${Math.round(C.deg(c))}°</text><text x="${x}" y="182">${t} ${f3(c)}</text>`; }).join('')}</svg>`;

const steps = [];
const S_ = (id, name, sheet, html, o = {}) => steps.push({ id, name, sheet, html, ...o });
const OW = ['그렇다', '아니다'], F3 = ['자연', '기술', '제도'];

/* 시작 */
S_('0-1', '시작하기', '활동지 1의 맨 위', () => `
<p>모둠 번호 ${num('team', undefined, '모둠 번호')} &nbsp; 로그를 ${pick('log', ['배웠다', '아직'], '로그를 배웠는지')}</p>
<p class="sm">「아직」을 고르면 3차시부터 로그 대신 N ÷ DF로 계산합니다.</p>
<h3>어느 쪽이 기사일까요?</h3>
<div class="docs"><div class="doc"><b>㉮</b>용량을 넘는 강우가 이어지면 하천 수위가 낮아도 침수 피해가 생겼다.</div><div class="doc"><b>㉯</b>해마다 되풀이되는 침수에 주민들이 대책을 요구했다.</div></div>
<p>${pick('q0', ['㉮', '㉯'], '기사라고 생각하는 쪽')}</p>
<p>무엇을 보고 알았나요?</p>${area('q0w', '그렇게 고른 이유')}
<h3>얼마나 닮았을까요?</h3>
<p>침수 기사 네 편과 논문 네 편이 닮은 정도를 0(전혀 다름)과 1(똑같음) 사이의 수로 어림하세요. 4차시에 구한 값과 맞추어 봅니다.</p>
<input type="range" min="0" max="1" step="0.01" data-k="guess" value="${get('guess') === '' ? 0.5 : get('guess')}" aria-label="닮은 정도 어림">
<p>내 어림 <span class="val" data-out="guess">${get('guess') === '' ? '막대를 움직이세요' : get('guess')}</span></p>`);

/* 1차시 */
S_('1-1', '옛 대전 사진 읽기', '활동지 1의 1번', () => `
<p>120년 전 대전 사람들은 어디에 많이 살았을까요? 사진 (가)만 보고 하나를 고르세요.</p>
<figure><img src="img/station_old.jpg" alt="옛 대전역을 찍은 흑백 사진"><figcaption>(가) 옛 대전역</figcaption></figure>
<p>처음 ${pick('p1', ['대전역', '둔산동', '송촌동'], '처음 고른 곳')}</p>
<div data-show="p1"${get('p1') ? '' : ' hidden'}><figure><img src="img/station_1904.jpg" alt="1904년 대전역 둘레를 찍은 흑백 사진"><figcaption>(나) 1904년 대전역 둘레</figcaption></figure>
<p>사진 (나)를 보고 한 번 바꿀 수 있습니다. &nbsp; 나중 ${pick('p2', ['대전역', '둔산동', '송촌동'], '나중에 고른 곳')}</p>
<p>답을 바꾸거나 바꾸지 않은 이유를 사진에서 찾아 쓰세요.</p>${area('p3', '이유')}</div>`);
S_('1-2', '기온 그래프 읽기', '활동지 1의 2번', () => `
<p>서기 1년부터의 기온을 산업화 이전 평균과 비교한 그래프입니다. 왼쪽 눈금(℃)으로 어림하여 읽으세요. 0.1 정도의 차이는 괜찮습니다.</p>
<figure><img src="img/temperature.jpg" alt="서기 1년부터 2020년 무렵까지의 기온 변화 그래프. 파란 선은 어림한 값, 빨간 선은 직접 잰 값"><figcaption>기온의 변화. 위키미디어 공용, Common Era Temperature (Efbrazil, CC BY-SA 4.0)</figcaption></figure>
${tbl(['읽을 곳', '약 ℃'], [['1600년대 최저', num('t1', -0.3, '1600년대 최저', .16)], ['2020년 무렵', num('t2', 1.2, '2020년 무렵', .16)], ['두 값의 차', num('t3', 1.5, '두 값의 차', .26)]])}
<p>기온이 낮던 1670년 조선에 경신대기근이 닥쳤습니다. 차례에 맞게 고르세요.</p>
${tbl(['기온', '들판', '농사', '사람', '마을'], [['낮아짐', '서리', pick('t4', ['흉년', '굶주림', '역병'], '농사', '흉년'), pick('t5', ['흉년', '굶주림', '역병'], '사람', '굶주림'), pick('t6', ['흉년', '굶주림', '역병'], '마을', '역병')]])}${chk}`, { hint: '1600년대에는 파란 선의 가장 아래를, 2020년에는 빨간 선의 끝을 봅니다. 0 아래의 값에는 -를 붙입니다.' });
S_('1-3', '이산화 탄소 배출량 비교하기', '활동지 1의 3번, 과제', () => `
<p>한 사람이 한 해에 배출하는 이산화 탄소의 양입니다. 각 나라는 네팔의 몇 배인지 반올림하여 자연수로 구하세요. (2024년)</p>
${tbl(['나라', '한 사람 (톤)', '네팔의 몇 배', '1750년부터 누적 비율'], [['네팔', '0.63', '1', '0.01%'], ['한국', '11.3', num('e1', 18, '한국'), '1.12% (16위)'], ['중국', '8.7', num('e2', 14, '중국'), '15.4% (2위)'], ['미국', '14.2', num('e3', 23, '미국'), '23.5% (1위)']])}
<p class="sm">Our World in Data, Global Carbon Budget (2025). 2026년 7월 27일 보관판</p>
<p>한국은 기후 변화에 책임이 큰 나라일까요? 표의 수를 넣어 쓰세요.</p>${area('e4', '의견')}${chk}`, { hint: '나라의 값을 0.63으로 나눕니다.' });
S_('1-4', '재난 연표 만들기', '활동지 1의 4번', () => `
<p>세 사건을 일어난 순서대로 놓고 사람들의 대응을 쓰세요. 마지막 줄에는 우리 동네에서 있었던 일을 씁니다.</p>
${tbl(['시기', '있었던 일', '사람들의 대응'], ['1670~1671년', '2020년', '2024년'].map((y, i) => [y, pick('y' + i, ['유등교 침하', '경신대기근', '정림동 침수'], y, ['경신대기근', '정림동 침수', '유등교 침하'][i]), i ? txt('yr' + i, y + ' 대응') : '나라가 곡식을 나누어 주었다 (구휼)']).concat([[txt('y3', '우리 동네 시기', '언제'), txt('y4', '우리 동네에서 있었던 일'), txt('y5', '우리 동네의 대응')]]))}
<p>짝에게 20초씩 말해 보세요.</p>${chk}`, { hint: '유등교는 2024년에 내려앉았습니다.' });
S_('1-5', '침수 원인 분류하기', '활동지 1의 5번', () => `
<p>어느 마을이 침수된 원인을 적은 쪽지입니다. 가장 가까운 칸을 하나 고르고, 다른 칸에도 걸치면 ☆를 누르세요. 모둠마다 달라도 됩니다.</p>
${tbl(['쪽지', '분류', '☆'], D.causes.map((c, i) => [`${D.marks[i]} ${c}`, pick('c' + i, F3, D.marks[i] + ' 분류'), `<span class="pick"><label><input type="checkbox" data-c="cs${i}"${get('cs' + i) ? ' checked' : ''} aria-label="${D.marks[i]} 두 칸 이상"><span>☆</span></label></span>`]))}
<p>☆를 한 쪽지를 하나 골라 두 칸 이상에 들어갈 수 있는 이유를 쓰세요.</p>${area('c6', '이유')}
<p>같은 비가 왔는데 옆 동네는 괜찮았다면 ${word('c7', F3, '첫째')} 과 ${word('c8', F3, '둘째')} 에서도 원인을 찾아야 합니다.</p>
<div class="box"><b>선생님에게 알려 줄 모둠 코드</b><div class="code" data-out="code">${code()}</div><span class="sm">어림한 수와 분류만 들어 있습니다. 강사 진행판에 넣으면 모둠끼리 비교합니다.</span></div>`);
S_('1-6', '사료와 해석 구분하기', '활동지 1의 6번', () => `
<p>학생이 AI로 그린 새 유등교입니다. 표의 자료로 알 수 있으면 ○, 없으면 ×를 고르세요.</p>
<figure style="max-width:560px"><img src="img/ai_bridge.jpg" alt="학생이 생성형 AI로 그린 유등교 그림"><figcaption>학생이 생성형 AI로 그린 유등교</figcaption></figure>
${tbl(['자료', '내려앉기 전 다리의 모습', '2026년 학생의 생각', '이유'], [['2024년 전에 찍은 사진', '○', '×'], ['학생이 AI로 그린 그림', '×', '○'], ['다리가 내려앉은 날의 기사', '×', '×']].map((r, i) => [r[0], OX('s' + i, r[0] + ', 다리의 모습', r[1]), OX('sa' + i, r[0] + ', 학생의 생각', r[2]), txt('sr' + i, '이유')]))}
<p>사료는 그 일이 일어난 시기에 남은 자료이고, 해석은 뒷날 사람이 의미를 붙여 만듭니다.</p>${chk}`, { hint: '100년 뒤의 사람이 이 자료만 보았다고 생각해 보세요.' });
S_('1-7', '탐구 질문 만들기', '활동지 1의 7번', () => `
<p>침수에서 궁금한 것을 쓰고, 글을 모아 단어를 세면 답할 수 있는 질문으로 바꾸세요.</p>
${tbl(['궁금한 것', '단어를 세어 답할 수 있는 질문'], [['사람들은 침수를 무엇 때문이라고 생각할까?', '침수 기사에는 비와 배수로 중 어느 단어가 더 많이 나올까?'], [txt('r1', '궁금한 것'), txt('r2', '바꾼 질문')]])}
<p>무엇을, 어느 글에서 셀지가 들어 있는지 확인하세요.</p>`);

/* 2차시 */
const NW = D.news, pc = w => Math.round(NW[w] / NW.N * 1000) / 10;
S_('2-1', '기사 수 비교하기', '활동지 2의 1번', () => `
<p>빅카인즈에서 2022년 1월 1일부터 2026년 12월 25일까지 나온 기사의 수입니다. 침수 기사 수를 기준으로 몇 %가 남는지 소수 첫째 자리까지 구하세요.</p>
${tbl(['검색어', '기사 수', '침수 기사의 몇 %', '하루 100건씩 읽으면'], [['침수', '154,709', '100%', '약 ' + num('n0', 1547, '침수', 1.01) + '일'], ['침수 AND 피해', '105,600', num('n1', pc('피해'), '피해', .051), '약 1,056일'], ['침수 AND 지원', '49,966', num('n2', pc('지원'), '지원', .051), '약 500일'], ['침수 AND 대책', '35,450', num('n3', pc('대책'), '대책', .051), '약 355일'], ['침수 AND 예측', '10,208', num('n4', pc('예측'), '예측', .051), '약 ' + num('n5', 102, '예측', .11) + '일']])}
<p class="sm">전체 언론사, 검색유형 뉴스, 형태소 분석, 제목+본문, 2026. 12. 25. 검색. AND는 두 단어가 모두 든 기사를 찾습니다.</p>
<p>검색어를 추가하면 어떤 기사가 빠질까요?</p>${area('n6', '빠지는 기사')}
<p>짝이 같은 단어로 검색했는데 기사 수가 다릅니다. 무엇을 맞추어 보아야 할까요?</p>${area('n7', '맞출 것')}${chk}`, { hint: '검색한 기사 수를 154,709로 나누고 100을 곱합니다.' });
S_('2-2', '기사 네 편 읽기', '활동지 2의 2번', () => `
<p>한 편씩 맡아 읽고 사람과 기관을 누르면 밑줄이 그어집니다.</p>
<div class="docs">${D.docs.slice(0, 4).map((d, i) => `<div class="doc"><b>${d.id}</b>${toks(d.text, 'u' + i)}</div>`).join('')}</div>
${tbl(['', '나온 사람 · 기관', '나온 수치', '나오지 않은 사람 (예)'], [['기사 1', '주민, 시장 상인', '서른 명', '반지하에 사는 사람']].concat([1, 2, 3].map(i => ['기사 ' + (i + 1), txt('h' + i, '나온 사람'), txt('hn' + i, '수치'), txt('hx' + i, '나오지 않은 사람')])))}
<p>네 편에서 가장 자주 나온 사람은 ${word('h4', ['주민', '주민들'], '가장 자주 나온 사람')} 이고, 수를 적은 기사는 ${num('h5', 1, '수를 적은 기사')} 편입니다.</p>${chk}`, { hint: '주민들도 주민으로 셉니다. 서른 명처럼 글자로 쓴 수도 찾으세요.', init: el => tokInit(el) });
S_('2-3', '사건의 순서 잇기', '활동지 2의 3번', () => `
<p>네 편의 내용을 사건이 일어난 순서로 이으세요. 근거가 된 기사 번호도 씁니다.</p>
${tbl(['원인', '첫째 피해', '둘째 피해', '대응'], [['폭우 (기사 1)', txt('o1', '첫째 피해', '내용 (기사 번호)'), txt('o2', '둘째 피해'), txt('o3', '대응')]])}
<p>어느 칸에 놓을 말이 가장 적은가요? 기사가 덜 다룬 자리일 수 있습니다.</p>${txt('o4', '말이 적은 칸')}`);
S_('2-4', '제목 바꿔 쓰기', '활동지 2의 4번', () => `
<p>나오지 않은 사람을 한 명 고르고, 그 사람의 입장에서 제목을 바꾸세요. 기사에 없는 사실은 넣지 않습니다.</p>
${tbl(['', '처음 제목', '누구의 입장', '바꾼 제목'], [['기사 3', '배수로 정비 대책 내놓아', '배수로를 고치는 사람', '해마다 잠기는 골목, 배수로는 누가 고칠까'], ['기사 4', '침수 대책으로 하천 출입 막아', txt('w1', '누구의 입장'), txt('w2', '바꾼 제목')]])}
<div class="doc"><b>기사 4</b>${D.docs[3].text}</div>
<p>두 제목은 무엇이 다른가요? 사실과 관점이라는 단어를 넣어 쓰세요.</p>${area('w3', '두 제목의 다른 점')}<p class="sm" data-need="w3" data-words="사실,관점"></p>`);
S_('2-5', '사설 읽고 의견 쓰기', '활동지 2의 5번', () => `
<div class="box"><b>사설 (지은 글)</b><br>비는 막을 수 없지만 피해는 줄일 수 있다. 해마다 같은 골목이 잠기는데 지원금만 되풀이된다. 이제는 배수로를 넓히고 위험한 곳을 미리 알리는 데 돈을 먼저 써야 한다.</div>
<p>주장</p>${txt('v1', '주장')}<p>이유</p>${txt('v2', '이유')}<p>더 필요한 수치</p>${txt('v3', '더 필요한 수치')}
<p>${pick('v4', ['동의', '반대', '보완'], '내 의견')} 가운데 하나를 고르고, 1번이나 2번에서 나온 수를 하나 넣어 세 문장 이내로 쓰세요.</p>${area('v5', '의견')}<p class="sm" data-need="v5" data-num="1" data-max="3"></p>`);
S_('2-6', '빅카인즈 검색하기', '활동지 2의 6번, 선택', () => `
<p>단어를 직접 골라 ${link('https://www.bigkinds.or.kr', '빅카인즈')}에서 검색하세요. 기간과 언론사는 1번과 같게 하고, 검색하기 전에 몇 건일지 먼저 어림합니다.</p>
${tbl(['침수 AND', '어림한 수', '찾은 수', '검색한 날', '침수 기사의 몇 %'], [0, 1].map(i => [txt('b' + i, '검색어'), num('ba' + i, undefined, '어림한 수'), num('bb' + i, undefined, '찾은 수'), txt('bd' + i, '검색한 날'), `<span data-pct="bb${i}"></span>`]))}
<p class="sm">1번과 검색한 날이 다르면 침수 기사 수도 다시 찾아 비교해야 정확합니다.</p>`);

/* 3차시 */
S_('3-0', '많이 나온 말이 중요한 말일까?', '활동지 3의 여는 질문', () => `
<p>${pick('z0', OW, '많이 나온 말이 중요한 말일까')}</p><p>이유를 쓰고 수업이 끝날 때 다시 읽어 보세요.</p>${area('z1', '이유')}
<h3>1. 리뷰 두 개 비교하기</h3>
<div class="docs"><div class="doc"><b>리뷰 1</b>디자인이 예쁘고, 가벼움.</div><div class="doc"><b>리뷰 2</b>디자인도 예쁘고, 화질도 좋음.</div></div>
<p>점수는 (리뷰 1에 나온 횟수) × (2 ÷ 그 단어가 나온 리뷰 수)입니다.</p>
${tbl(['단어', '리뷰 1의 횟수', '2 ÷ 리뷰 수', '점수'], [['디자인', '1', num('z2', 1, '디자인'), num('z3', 1, '디자인 점수')], ['가벼움', '1', num('z4', 2, '가벼움'), num('z5', 2, '가벼움 점수')]])}
<p>횟수는 똑같이 1번인데 ${word('z6', ['가벼움'], '점수가 더 높은 단어')} 의 점수가 더 높은 이유는 무엇인가요?</p>${txt('z7', '이유')}${chk}`, { hint: '디자인은 두 리뷰에 모두 있고 가벼움은 리뷰 1에만 있습니다.' });
S_('3-2', '글 여덟 편 세기: TF와 DF', '활동지 3의 2번', () => `
<p>글을 한 편씩 맡아 단어를 글자 그대로 셉니다. 재난지원금의 지원도 한 번으로 셉니다. 글과 단어를 고르고, 그 단어가 든 자리를 모두 누른 뒤 표에 적으세요.</p>
<p>${D.docs.map((d, i) => `<button class="btn w" data-doc="${i}" style="padding:4px 10px">${d.id}</button>`).join(' ')}</p>
<p>${D.words.map(w => `<button class="btn w" data-word="${w}" style="padding:4px 10px">${w}</button>`).join(' ')}</p>
<div class="box" data-count></div>
<div class="tw big"><table><thead><tr><th>단어</th>${D.docs.map(d => `<th>${d.id}</th>`).join('')}<th>기사 TF</th><th>논문 TF</th><th>DF</th></tr></thead><tbody>
${R.map((r, j) => { const g = ['침수', '하천', '지원'].includes(r.w); return `<tr><th scope="row">${r.w}</th>${r.c.map((n, i) => `<td>${g ? n : num(`m${j}_${i}`, n, `${D.docs[i].id} ${r.w}`)}</td>`).join('')}<td>${g ? r.tf[0] : num(`m${j}_a`, r.tf[0], r.w + ' 기사 TF')}</td><td>${g ? r.tf[1] : num(`m${j}_b`, r.tf[1], r.w + ' 논문 TF')}</td><td>${g && r.w !== '지원' ? r.df : num(`m${j}_d`, r.df, r.w + ' DF')}</td></tr>`; }).join('')}</tbody></table></div>
<p>TF는 나온 횟수의 합, DF는 그 단어가 나온 글의 수입니다. 나오지 않으면 0을 씁니다.</p>${chk}`, { hint: 'DF는 횟수가 아니라 0이 아닌 칸의 수입니다.', init: countInit });
S_('3-3', 'IDF 구하기', '활동지 3의 3번', () => {
  const ds = [8, 4, 3, 2, 1];
  return `<p>${LOG() ? 'IDF = log (N ÷ DF)입니다. N은 글의 수이고 여기서는 8입니다. log의 밑은 10입니다. 계산기로 소수 셋째 자리까지 구하세요.' : 'N은 글의 수이고 여기서는 8입니다. N ÷ DF를 소수 셋째 자리까지 구하세요. 로그를 배우면 여기에 로그를 씌웁니다.'}</p>
${tbl(['DF', ...ds], [['N ÷ DF', ...ds.map((d, i) => i ? num('i' + i, 8 / d, `DF ${d}일 때 N ÷ DF`) : '1')]].concat(LOG() ? [['IDF', ...ds.map((d, i) => num('j' + i, C.idf(8, d), `DF ${d}일 때 IDF`))]] : []))}
<p>DF가 작을수록 값은 ${pick('j5', ['커진다', '작아진다'], 'DF가 작을수록', '커진다')} 모든 글에 나온 단어의 값은 ${num('j6', LOG() ? 0 : 1, '모든 글에 나온 단어')} 입니다.</p>
${LOG() ? `<p>DF가 4에서 2로 줄 때와 2에서 1로 줄 때 IDF는 똑같이 ${num('j7', C.idf(8, 4), '늘어나는 양')} 만큼 커집니다.</p>` : ''}${chk}`; }, { hint: 'log 8을 눌러 0.903이 나오는지 보세요. 2.079가 나오면 ln을 누른 것입니다.' });
const T34 = [['침수', 0], ['피해', 0], ['주민', 0], ['대책', 0], ['지원', 0], ['강우', 1], ['예측', 1]];
S_('3-4', 'TF-IDF 구하기', '활동지 3의 4번', () => `
<p>2번과 3번의 값을 옮겨 쓰고 곱하세요.</p>
${tbl(['단어', '묶음', 'TF', IDFN(), '곱한 값'], T34.map(([w, g], i) => [w, g ? '논문' : '기사', i ? num('k' + i, by[w].tf[g], w + ' TF') : by[w].tf[g], i ? num('l' + i, idf(by[w].df), w + ' ' + IDFN()) : f3(idf(8)), num('q' + i, ti(w, g), w + ' 곱한 값', .0051)]))}
${LOG() ? `<p>대책은 3번, 지원은 2번 나왔는데 TF-IDF가 같습니다. log 4 = 2 log 2, log 8 = 3 log 2를 이용하여 보이세요.</p>${area('q9', '같은 이유')}` : ''}${chk}`, { hint: '글 안에 많이 나온 정도(TF)와 다른 글에 드문 정도를 곱합니다.' });
S_('3-5', '횟수와 TF-IDF 비교하기', '활동지 3의 5번', () => `
<p>왼쪽은 기사 네 편의 횟수입니다. 오른쪽 그래프에서 단어 위를 눌러 막대를 그리세요. 아래 칸에 값을 써도 됩니다.</p>
<div data-bars></div>${chk}
${tbl(['', '횟수 1위', (LOG() ? 'TF-IDF' : '곱한 값') + ' 1위', '1위가 바뀐 이유'], [['기사', '피해 (5번)', word('x0', LOG() ? ['지원, 대책', '대책, 지원', '지원', '대책', '지원과 대책', '대책과 지원'] : ['지원'], '기사 1위'), txt('x1', '기사 1위가 바뀐 이유')], ['논문', '침수 (6번)', word('x2', ['예측'], '논문 1위'), txt('x3', '논문 1위가 바뀐 이유')]])}
<p>1위 단어는 1차시에 나눈 자연, 기술, 제도 가운데 무엇에 관한 말인가요? 단어가 든 문장으로 돌아가 정하고, 갈리면 이유를 말하세요.</p>
${tbl(['단어', '들어 있는 문장', '분야'], [['지원', '지원 대상을 반지하 가구까지 넓히고', pick('x4', F3, '지원')], ['대책', '배수로 정비 대책을 내놓았지만', pick('x5', F3, '대책')], ['예측', '강우 자료로 도시 침수를 예측하는', pick('x6', F3, '예측')]])}`, { hint: '4번에서 구한 값을 봅니다. 침수의 막대는 높이가 얼마인가요?', init: barInit });
S_('3-6', '모든 글에 나온 단어', '활동지 3의 6번', () => `
<p>침수는 여덟 편에 모두 나옵니다. 침수라는 단어로 할 수 있으면 ○, 할 수 없으면 ×를 고르고 이유를 쓰세요.</p>
${tbl(['하려는 일', '침수로 될까', '이유'], [['여덟 편을 기사와 논문으로 구별하기', '×'], ['많은 글에서 침수 이야기만 모으기', '○'], ['이 여덟 편이 무엇을 다루는지 알기', '○']].map((r, i) => [r[0], OX('a' + i, r[0], r[1]), txt('ar' + i, '이유')]))}
<p>다른 주제의 글 92편을 더해 100편이 되고 침수는 그대로 8편에만 나온다면 침수의 값은 ${LOG() ? 'log(100 ÷ 8)' : '100 ÷ 8'} = ${num('a4', C.idf(100, 8, KIND()), '100편일 때')} 입니다.</p>
<h3>실제 기사 수로 구하기</h3><p>침수로 찾은 154,709건이 N, 단어를 더해 찾은 기사 수가 DF입니다.</p>
${tbl(['단어', 'DF', 'N ÷ DF', ...(LOG() ? ['IDF'] : []), '글 여덟 편의 ' + IDFN()], ['피해', '지원', '대책', '예측'].map((w, i) => [w, NW[w].toLocaleString(), i ? num('aa' + i, NW.N / NW[w], w + ' N ÷ DF') : f3(NW.N / NW[w]), ...(LOG() ? [i ? num('ab' + i, C.idf(NW.N, NW[w]), w + ' IDF') : '0.166'] : []), f3(idf(by[w].df))]))}
<p>값이 가장 큰 단어는 글 여덟 편에서는 지원이고, 실제 기사에서는 ${word('a5', ['예측'], '실제 기사에서 가장 큰 단어')} 입니다.</p>
<h3>처음 질문으로</h3><p>많이 나온 말이 중요한 말일까요? 처음에 쓴 이유를 다시 읽고 달라진 생각을 쓰세요.</p><p class="sm">처음 생각: ${esc(get('z0') || '아직 쓰지 않음')} ${esc(get('z1'))}</p>${area('a6', '달라진 생각')}${chk}`, { hint: '한 단어의 값은 함께 놓인 글에 따라 달라집니다.' });

/* 4차시 */
const PAP = [['①', 'DNN 및 LSTM 기반 딥러닝 모형을 활용한 태화강 유역의 수위 예측', '이명진 외', '2021', '한국수자원학회논문집'], ['②', 'LSTM 모형과 로지스틱 회귀를 통한 도시 침수 범위의 예측', '김현일 외', '2018', '한국수자원학회논문집'], ['③', '뉴스 단어를 이용한 반지하 침수 예보 모형', '박○○ 외', '2022', '학술지 이름 없음']];
S_('4-1', 'AI가 알려 준 논문 확인하기', '활동지 4의 1번', () => { const p = PAP[Math.max(0, ['①', '②', '③'].indexOf(get('g0')))]; return `
<p>AI에게 침수 논문을 물었더니 이런 목록이 나왔다고 합시다. 정말 있는 논문인지 확인합니다.</p>
${tbl(['', '목록에 적힌 것', '판정'], PAP.map((r, i) => [r[0], `${r[1]}<br><span class="sm">${r.slice(2).join(', ')}</span>`, pick('g' + (i + 1), ['실재', '서지 다름', '확인 안 됨'], r[0] + ' 판정', ['실재', '서지 다름', '확인 안 됨'][i])]))}
<p>찾는 곳 ${link('https://koreascience.kr', 'KoreaScience')}, ${link('https://www.riss.kr', 'RISS')}, ${link('https://www.kci.go.kr', 'KCI')}. 제목 전체로 찾고, 논문이 실린 쪽을 엽니다.</p>
<p>맡은 논문 ${pick('g0', ['①', '②', '③'], '맡은 논문')} <button class="btn w noprint" data-act="copy" data-t="${esc(p[1])}">제목 복사하기</button></p>
${tbl(['맞출 것', '목록에 적힌 것', '원문에 적힌 것', '같은가'], ['제목', '지은이', '연도', '학술지'].map((t, i) => [t, p[i + 1], txt('gg' + i, '원문의 ' + t), pick('gh' + i, ['같다', '다르다'], t)]))}
<p>찾은 쪽의 주소</p>${txt('g5', '찾은 쪽의 주소')}
<p class="sm">네 가지가 모두 맞으면 실재, 하나라도 다르면 서지 다름, 찾지 못하면 확인 안 됨입니다. 확인되지 않은 논문은 자료로 쓰지 않습니다.</p>${chk}`; }, { hint: '제목이 같아도 연도와 학술지까지 끝까지 맞추어 보세요.', redraw: ['g0'] });
S_('4-2', '두 단어로 코사인 구하기', '활동지 4의 2번', () => `
<p>피해와 예측의 횟수를 좌표로 하는 점을 찍고 원점에서 화살표를 그립니다. 기사는 (5, 0)입니다. 그래프를 눌러 논문의 점을 찍으세요.</p>
<div data-plane style="max-width:460px"></div>
<p>논문의 점 ( ${num('d1', 1, '논문의 피해')} , ${num('d2', 4, '논문의 예측')} )</p>
<p>곱의 합 = 5 × 1 + 0 × 4 = ${num('d3', 5, '곱의 합')} &nbsp; 기사의 길이 = √(5² + 0²) = ${num('d4', 5, '기사의 길이')} &nbsp; 논문의 길이 = √(1² + 4²) = √17 ≒ ${num('d5', Math.sqrt(17), '논문의 길이')}</p>
<p>코사인 = (곱의 합) ÷ (두 길이의 곱) ≒ ${num('d6', C.cos([5, 0], [1, 4]), '코사인')}</p>
<p>코사인이 1에 가까우면 두 화살표의 방향이 ${pick('d7', ['비슷하고', '다르고'], '1에 가까우면', '비슷하고')} 0에 가까우면 거의 ${pick('d8', ['겹친다', '직각이다'], '0에 가까우면', '직각이다')}</p>${chk}<div data-free></div>`, { hint: '곱의 합을 두 길이의 곱(5 × 4.123)으로 나눕니다.', init: planeInit });
S_('4-3', '열두 단어로 코사인 구하기', '활동지 4의 3번', () => `
<p>3차시에 구한 TF를 단어의 순서대로 늘어놓은 것이 기사 벡터와 논문 벡터입니다. 두 수의 곱을 빈칸에 쓰세요.</p>
${tbl(['', ...D.words], [['기사', ...R.map(r => r.tf[0])], ['논문', ...R.map(r => r.tf[1])], ['곱', ...R.map((r, i) => num('f' + i, r.tf[0] * r.tf[1], r.w + '의 곱'))]], 'big')}
<p>곱의 합 = ${num('f20', 33, '곱의 합')} &nbsp; 기사의 길이 = √78 ≒ 8.832 &nbsp; 논문의 길이 = √100 = ${num('f21', 10, '논문의 길이')}</p>
<p>코사인 = (곱의 합) ÷ 88.32 ≒ ${num('f22', C.both(R, 8).tf, '코사인')} &nbsp; 내 어림 ${get('guess') === '' ? '없음' : get('guess')}</p>
<p>곱이 가장 큰 단어는 ${word('f23', ['침수'], '곱이 가장 큰 단어')} 이고, 곱의 합 33 가운데 ${num('f24', 24, '침수의 곱')} 를 차지합니다.</p>
${LOG() ? `<p>TF-IDF로 구하면 곱의 합 = 0.602 × 0.602 + 1.505 × 0.301 ≒ ${num('f25', .815, 'TF-IDF 곱의 합', .0021)}, 코사인 = (곱의 합) ÷ 15.995 ≒ ${num('f26', C.both(R, 8).tfidf, 'TF-IDF 코사인')}</p>` : ''}${chk}<div data-arrow></div>`, { hint: '한쪽이 0이면 곱도 0입니다. 곱이 0이 아닌 단어는 셋뿐입니다.', after: el => { el.querySelector('[data-arrow]').innerHTML = `<figure style="max-width:520px">${arrows([['횟수', C.both(R, 8).tf], ...(LOG() ? [['TF-IDF', C.both(R, 8).tfidf]] : [])])}<figcaption>두 묶음의 화살표가 이루는 각. 값은 비율이 아니라 방향이 가까운 정도입니다.</figcaption></figure>`; } });
S_('4-4', '단어 하나 빼 보기', '활동지 4의 4번', () => `
<p>0.374를 만든 단어가 무엇인지 하나씩 빼서 알아봅니다. 침수는 손으로 먼저 구하세요.</p>
<p>곱의 합 = 33 - 24 = ${num('r20', 9, '침수를 뺀 곱의 합')} &nbsp; 두 길이 = √(78 - 16) ≒ ${num('r21', Math.sqrt(62), '기사의 길이')} , √(100 - 36) = ${num('r22', 8, '논문의 길이')} &nbsp; 코사인 ≒ ${num('r23', C.both(R.filter(r => r.w !== '침수'), 8).tf, '침수를 뺀 코사인')}</p>${chk}
<h3>다른 단어도 빼 보기</h3><p>뺄 단어를 고르고 횟수 코사인이 어떻게 될지 예상한 뒤 확인하세요.</p><div data-drop></div>
<p>${LOG() ? '침수를 뺐는데 TF-IDF 코사인은 왜 그대로일까요?' : '곱의 합에 가장 많이 보탠 단어는 무엇이었나요?'}</p>${area('r24', '이유')}
<p>주민을 빼면 횟수 코사인이 커집니다. 그 이유를 곱의 합과 길이로 설명하세요.</p>${area('r25', '이유')}`, { hint: '곱의 합에서는 두 횟수의 곱을, 길이의 제곱에서는 횟수의 제곱을 뺍니다.', init: dropInit });
S_('4-5', '0.051이 바뀌는 경우', '활동지 4의 5번', () => LOG() ? `
<p>TF-IDF 코사인 0.051이 바뀌면 ○, 그대로면 ×를 고르고, 둘을 골라 이유를 쓰세요. 네 칸을 모두 고르면 값을 볼 수 있습니다.</p>
${tbl(['바꿀 것', '바뀔까', '이유', '바꾼 값'], [['기사 네 편의 횟수를 모두 두 배로', '×'], ['로그의 밑을 10에서 2로', '×'], ['재난지원금의 지원은 세지 않기', '○'], ['IDF의 식 끝에 1을 더하기', '○']].map((r, i) => [r[0], OX('o_' + i, r[0], r[1]), txt('or' + i, '이유'), `<span data-res="${i}"></span>`]))}
${chk}<p>보고서에 코사인을 쓸 때 함께 적어야 할 것을 두 가지 쓰세요.</p>${area('o_5', '함께 적을 것')}` : '<p>이 활동은 로그를 배운 뒤에 합니다. 4번에서 단어를 더 빼 보고 6번으로 넘어가세요.</p>', { hint: '화살표의 방향이 바뀌나요, 길이만 바뀌나요?', after: el => { const v = [C.both(R.map(r => ({ ...r, tf: [r.tf[0] * 2, r.tf[1]] })), 8).tfidf, C.both(R, 8, 'log2').tfidf, C.both(C.table(D.docs.map(d => ({ ...d, text: d.text.replace('재난지원금', '재난금') })), D.words), 8).tfidf, C.both(R, 8, 'log1').tfidf]; if ([0, 1, 2, 3].every(i => get('o_' + i))) el.querySelectorAll('[data-res]').forEach((s, i) => { s.textContent = f3(v[i]); }); } });
S_('4-6', '결론 쓰기', '활동지 4의 6번', () => `
<p>기사와 논문은 같은 말을 하나요? 숫자 하나, 단어 두 개, 분야(자연, 기술, 제도)를 넣어 두 문장으로 쓰세요. 1차시의 분류표를 다시 펴 보세요.</p>
<p class="sm">내 어림 ${get('guess') === '' ? '없음' : get('guess')}. 구한 값 횟수 0.374${LOG() ? ', TF-IDF 0.051' : ', 침수를 빼면 0.143'}. ${LOG() ? '여덟 편을 네 편씩 나누는 방법 35가지 가운데 기사와 논문으로 나눈 0.051이 가장 작고 가운데 값은 0.393입니다.' : ''}</p>
${area('end', '결론')}<p class="sm" data-need="end" data-num="1" data-word2="1" data-field="1" data-max="2"></p>
<p>짝의 질문을 한 번 듣고 고치세요.</p>${area('end2', '고친 결론')}
<p class="sm">단어가 함께 나온다고 해서 원인이라고 할 수는 없습니다. 침수의 원인을 말하려면 강수량, 배수 용량, 하천 수위 같은 측정 자료가 더 필요합니다.</p>`);
S_('4-7', '확인 문제', '활동지 4의 확인 문제, 과제', () => LOG() ? `
<p>휴대전화 리뷰 10편에서 세 단어를 세었습니다. 묶음 P는 별점이 높은 리뷰, 묶음 Q는 별점이 낮은 리뷰입니다.</p>
${tbl(['단어', 'P의 TF', 'Q의 TF', 'DF', 'IDF = log(10 ÷ DF)', 'P의 TF-IDF', 'Q의 TF-IDF'], [['배터리', 6, 6, 10], ['가볍다', 4, 0, 4], ['뜨겁다', 0, 2, 1]].map((r, i) => [...r, num('t_' + i, C.idf(10, r[3]), r[0] + ' IDF'), num('tp' + i, r[1] * C.idf(10, r[3]), r[0] + ' P', .0051), num('tq' + i, r[2] * C.idf(10, r[3]), r[0] + ' Q', .0051)]))}
<p>횟수로 구한 P와 Q의 코사인 ${num('t_5', C.cos([6, 4, 0], [6, 0, 2]), '횟수 코사인', .0021)} &nbsp; TF-IDF로 구한 코사인 ${num('t_6', 0, 'TF-IDF 코사인')}</p>
<p class="sm">√52 ≒ 7.211, √40 ≒ 6.325</p>
<p>「코사인이 0이니 두 묶음은 아무 상관이 없다」는 말이 맞는지 이유와 함께 쓰세요.</p>${area('t_7', '판단과 이유')}${chk}` : '<p>이 문제는 로그를 배운 뒤에 풉니다.</p>', { hint: '배터리는 리뷰 10편에 모두 나옵니다.' });

/* 5차시 */
S_('5-1', '새 글로 다시 해 보기', '활동지 5', () => `<p>다른 주제의 새 글 네 편으로 3차시와 4차시에 한 일을 처음부터 혼자 합니다. 문항지는 선생님이 종이로 나누어 줍니다.</p>${tbl(['문항', '할 일', '배운 곳'], [['1', '단어를 세어 TF-IDF 구하기', '3차시'], ['2', '코사인 구하기', '4차시'], ['3', '단어 세 개를 골라 견주기', '4차시'], ['4', '기사를 더해 보고 결론 쓰기', '4차시']])}<p>문항 2~4에는 식과 이유를 함께 씁니다. 계산기를 써도 됩니다.</p>`);
S_('5-9', '우리 주제로 바꾸기', '활동지 7의 4번', () => `
<p>우리 지역이나 학교의 일로 주제를 바꿉니다. 기사와 논문을 두 편씩 넣어도 됩니다. 두 번 이상 나온 명사만 넣는 것처럼 단어를 고르는 기준을 먼저 정하세요.</p>
${[['L1', '우리 주제'], ['L2', '모든 글에 나올 단어'], ['L3', '한쪽에만 나올 단어'], ['L4', '단어를 고르는 기준'], ['L5', '첫 질문']].map(([k, l]) => `<p>${l}</p>${txt(k, l)}`).join('')}
<p style="margin-top:16px"><a class="btn" href="tool.html">우리 글로 세기</a></p>
<h3>달라진 생각</h3><p>하천은 왜 자꾸 범람할까요? 첫 시간의 질문을 다시 읽고 달라진 생각을 한 문장으로 쓰세요.</p>${area('L6', '달라진 생각')}`);

/* 심화 */
const FS = [['log(N ÷ DF)', 'log'], ['ln(N ÷ DF)', 'ln'], ['ln((1 + N) ÷ (1 + DF))', 'smooth'], ['ln((1 + N) ÷ (1 + DF)) + 1', 'smooth1']];
S_('6-1', 'IDF는 왜 식이 여러 가지일까', '활동지 6의 1번', () => `
<p>지원의 IDF가 우리 표에서는 0.903인데 파이썬 도구 scikit-learn에서는 2.504입니다. N = 8일 때 네 식의 값을 구하세요. ln은 밑이 e(약 2.718)인 로그입니다.</p>
${tbl(['식', '침수 (DF 8)', '피해 (DF 4)', '지원 (DF 1)', 'DF가 0이면'], FS.map(([n, k], i) => [n, i < 2 ? '0' : num('u_' + i + 'a', C.idf(8, 8, k), '침수'), num('u_' + i + 'b', C.idf(8, 4, k), '피해'), num('u_' + i + 'c', C.idf(8, 1, k), '지원'), pick('u_' + i + 'd', ['구한다', '못 구한다'], n, i < 2 ? '못 구한다' : '구한다')]))}${chk}`, { hint: '2.504가 나오는 줄이 scikit-learn의 식입니다. DF에 1을 더하면 0으로 나누는 일이 없습니다.' });
S_('6-2', '로그를 쓰는 이유와 밑 바꾸기', '활동지 6의 2번과 3번', () => `
<p>한 편에만 나온 단어가 있습니다. 글의 수가 열 배씩 늘어날 때 표를 채우세요.</p>
${tbl(['N', '8', '80', '800'], [['N ÷ DF', '8', num('v_1', 80, '80편'), num('v_2', 800, '800편')], ['log(N ÷ DF)', '0.903', num('v_3', Math.log10(80), '80편의 로그'), num('v_4', Math.log10(800), '800편의 로그')]])}
<p>로그를 쓰지 않으면 글이 800편일 때 한 번 나온 단어의 점수는 어떻게 될까요?</p>${area('v_5', '로그를 쓰지 않으면')}
<h3>밑 바꾸기</h3>${tbl(['기사 TF-IDF', '밑 10', '밑 e', '밑 2'], [['지원', 2, 1], ['대책', 3, 2], ['피해', 5, 4]].map(([w, t, d]) => [`${w} (TF ${t}, DF ${d})`, f3(t * C.idf(8, d)), num('v_' + w + 'e', t * C.idf(8, d, 'ln'), w + ' 밑 e', .0051), num('v_' + w + '2', t * C.idf(8, d, 'log2'), w + ' 밑 2')]))}
<p>밑을 바꾸어도 순위와 코사인이 그대로인 이유를 쓰세요.</p>${area('v_9', '이유')}${chk}`, { hint: 'ln x는 log x의 약 2.303배입니다. 여덟 편을 반씩 세 번 나누면 한 편이 남습니다.' });
S_('6-3', '1 더하기', '활동지 6의 4번', () => `
<p>점수를 TF × (IDF + c)라고 하면 c에 대한 일차함수가 되고 기울기는 TF입니다. IDF는 ln((1 + N) ÷ (1 + DF))를 씁니다. c를 움직여 1위가 언제 바뀌는지 찾으세요.</p>
<input type="range" min="0" max="1" step="0.005" value="0" data-c1 aria-label="더하는 수 c"><p>c = <b data-cv>0</b> &nbsp; 1위 <b data-c2></b></p><figure data-cl style="max-width:620px"></figure>
<p>피해와 주민이 만나는 c를 식으로 구하세요. 5c + 2.939 = 4c + 3.244에서 c = ${num('w_1', .305, '만나는 c')}</p>${chk}
<p>곱하면 순위가 그대로인데 더하면 왜 바뀔 수 있나요?</p>${area('w_2', '이유')}`, { hint: '양쪽에서 4c와 2.939를 뺍니다.', init: lineInit });
S_('6-4', '식을 바꾸어 견주기', '활동지 6의 5번과 6번', () => `
<p>엑셀의 K열을 바꾸는 일을 여기서 합니다. 식을 고르면 글 여덟 편의 결과가 바뀝니다.</p>
<p>${pick('m_k', FS.map(x => x[0]), 'IDF의 식')}</p><div data-fm></div>
<p>식을 바꾸어도 그대로인 결과와 바뀌는 결과를 나누어 쓰세요.</p>${area('m_1', '그대로인 결과와 바뀌는 결과')}
<p>손으로 세는 글 여덟 편에는 어떤 식을, 글이 계속 늘어나는 도구에는 어떤 식을 쓸까요? 이유도 쓰세요.</p>${area('m_2', '고른 식과 이유')}`, { init: el => { const p = () => { const f = FS.find(x => x[0] === get('m_k')) || FS[0], b = C.both(R, 8, f[1]), top = g => { const s = R.map(r => [r.w, r.tf[g] * C.idf(8, r.df, f[1])]), m = Math.max(...s.map(x => x[1])); return s.filter(x => m - x[1] < 1e-9).map(x => x[0]).join(', ') + ' (' + f3(m) + ')'; }; el.querySelector('[data-fm]').innerHTML = tbl(['식', '기사 1위', '논문 1위', 'TF-IDF 코사인'], [[f[0], top(0), top(1), f3(b.tfidf)]]); }; el.addEventListener('change', p); p(); } });
S_('6-5', 'TEXTOM의 식 알아내기', '활동지 6의 7번', () => `
<p>텍스트 분석 도구 TEXTOM의 매뉴얼에 실린 결과표입니다. 분석한 글의 수 N과 로그의 밑은 적혀 있지 않습니다. N = DF × (밑의 IDF제곱)으로 거꾸로 구하세요.</p>
<figure><img src="img/textom.jpg" alt="TEXTOM 매뉴얼에 실린 단어별 TF-IDF 결과표"><figcaption>TEXTOM 매뉴얼 46쪽</figcaption></figure>
${tbl(['단어', 'DF', 'IDF', '밑이 10이면 N', '밑이 e이면 N'], [['먹', 162, .8913], ['맛집', 193, .7162], ['가족', 97, 1.4042], ['메뉴', 57, 1.9358]].map(([w, d, k], i) => [w, d, k, i ? num('n_' + i, Math.round(d * 10 ** k), w + ' 밑 10', 1.6) : '1,261', num('n_e' + i, 395, w + ' 밑 e', 1.1)]))}
<p>이 도구가 쓴 로그의 밑은 ${pick('n_8', ['10', 'e'], '밑', 'e')} 이고 분석한 글은 ${num('n_9', 395, '글의 수')} 편입니다. 그렇게 생각한 이유를 쓰세요.</p>${area('n_7', '이유')}
<p>먹의 TF-IDF 218.37을 IDF 0.8913으로 나누어 TF를 구하면 ${num('n_6', 245, '먹의 TF')} 번입니다.</p>${chk}`, { hint: '같은 글을 분석했으니 N은 단어마다 같아야 합니다.' });

/* 밑줄 긋기 */
function toks(text, k, wd) { const on = String(get(k)).split(',').filter(Boolean); return text.split(' ').map((t, i) => `<button type="button" class="tok" data-tk="${k}" data-i="${i}" aria-pressed="${on.includes(String(i))}">${t}</button>`).join(' '); }
function tokInit(el, cb) { el.querySelectorAll('.tok').forEach(b => b.onclick = () => { const k = b.dataset.tk; let s = String(get(k)).split(',').filter(Boolean); s = s.includes(b.dataset.i) ? s.filter(x => x !== b.dataset.i) : [...s, b.dataset.i]; set(k, s.join(',')); b.setAttribute('aria-pressed', s.includes(b.dataset.i)); if (cb) cb(); }); }
function countInit(el) {
  let di = +get('mydoc') || 0, wi = D.words.indexOf(get('myword')); if (wi < 0) wi = 2;
  const box = el.querySelector('[data-count]');
  const draw = () => {
    const k = `c_${di}_${wi}`, d = D.docs[di], w = D.words[wi];
    el.querySelectorAll('[data-doc]').forEach(b => b.style.background = +b.dataset.doc === di ? 'var(--band)' : ''); el.querySelectorAll('[data-word]').forEach(b => b.style.background = b.dataset.word === w ? 'var(--band)' : '');
    box.innerHTML = `<b>${d.id}</b><br>${toks(d.text, k)}<p>${d.id}에서 ${w} <span class="val" data-cn></span> 번 <button class="btn w noprint" data-put>표에 적기</button> <span class="msg" role="status"></span></p>`;
    const n = () => String(get(k)).split(',').filter(Boolean).length, up = () => { box.querySelector('[data-cn]').textContent = n(); }; tokInit(box, up); up();
    box.querySelector('[data-put]').onclick = () => { const i = el.querySelector(`[data-k="m${wi}_${di}"]`), m = box.querySelector('.msg'); if (!i) { m.textContent = '이미 적혀 있는 칸입니다.'; return; } i.value = n(); set(i.dataset.k, i.value); i.className = 'n'; m.textContent = '적었습니다.'; };
  };
  el.querySelectorAll('[data-doc]').forEach(b => b.onclick = () => { di = +b.dataset.doc; set('mydoc', String(di)); draw(); });
  el.querySelectorAll('[data-word]').forEach(b => b.onclick = () => { wi = D.words.indexOf(b.dataset.word); set('myword', b.dataset.word); draw(); }); draw();
}
/* 막대 그리기 */
function barInit(el) {
  const ws = D.words.slice(0, 7), given = ['하천', '대피'], max = LOG() ? 2 : 16, st = LOG() ? .05 : .5, box = el.querySelector('[data-bars]'), W = 420, H = 250, bx = i => 46 + i * 53;
  ws.forEach(w => { if (!given.includes(w)) A['bar_' + w] = { n: ti(w, 0), t: LOG() ? .051 : .51 }; });
  const val = w => given.includes(w) ? ti(w, 0) : parse(get('bar_' + w));
  const svg = (f, m, ticks, l, mine) => `<svg viewBox="0 0 ${W} ${H + 34}" role="img" aria-label="${l}"><g stroke="#111" fill="none"><path d="M36 10V${H}H${W}"/></g>${ticks.map(t => `<path stroke="#d9dde3" d="M36 ${H - t / m * 230}H${W}"/><text x="30" y="${H - t / m * 230 + 5}" text-anchor="end">${t}</text>`).join('')}${ws.map((w, i) => { const v = f(w); return `${v ? `<rect x="${bx(i)}" y="${H - v / m * 230}" width="34" height="${v / m * 230}" fill="${mine && given.includes(w) ? '#9aa2ad' : '#111'}"/>` : ''}<text x="${bx(i) + 17}" y="${H + 20}" text-anchor="middle">${w}</text>`; }).join('')}</svg>`;
  const draw = () => {
    box.innerHTML = `<div class="two"><figure>${svg(w => by[w].tf[0], 5.5, [0, 1, 2, 3, 4, 5], '기사 네 편의 횟수 막대그래프')}<figcaption>횟수</figcaption></figure><figure data-g style="cursor:crosshair">${svg(val, max * 1.05, LOG() ? [0, .5, 1, 1.5, 2] : [0, 4, 8, 12, 16], '내가 그린 막대그래프', 1)}<figcaption>${LOG() ? 'TF-IDF' : 'TF × (N ÷ DF)'} (회색은 이미 그린 막대)</figcaption></figure></div><p>${ws.filter(w => !given.includes(w)).map(w => `<label>${w} <input class="n" inputmode="decimal" data-k="bar_${w}" value="${esc(get('bar_' + w))}"></label>`).join(' &nbsp; ')}</p>`;
    const g = box.querySelector('[data-g] svg'); g.onclick = e => { const r = g.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * (H + 34), i = ws.findIndex((_, i) => x >= bx(i) - 9 && x < bx(i) + 44); if (i < 0 || given.includes(ws[i])) return; const v = Math.min(max, Math.max(0, Math.round((H - y) / 230 * max * 1.05 / st) * st)); set('bar_' + ws[i], f3(v)); draw(); };
    box.querySelectorAll('input').forEach(i => i.onchange = () => { set(i.dataset.k, i.value.trim()); draw(); });
  }; draw();
}
/* 두 단어 좌표평면 */
function planeInit(el) {
  const box = el.querySelector('[data-plane]'), free = el.querySelector('[data-free]'), P = (x, y) => [50 + x * 56, 350 - y * 56];
  const draw = () => {
    const x = parse(get('d1')), y = parse(get('d2')), ok = x !== null && y !== null && x >= 0 && y >= 0 && x <= 6 && y <= 6; let g = '';
    for (let i = 0; i <= 6; i++) { const [a, b] = P(i, i); g += `<path stroke="#d9dde3" d="M${a} 14V350M50 ${b}H400"/><text x="${a}" y="370" text-anchor="middle">${i}</text>${i ? `<text x="40" y="${b + 5}" text-anchor="end">${i}</text>` : ''}`; }
    const ar = (x, y, t) => { const [a, b] = P(x, y); return `<path d="M50 350L${a} ${b}" stroke="#111" stroke-width="2.2" marker-end="url(#ap)"/><text x="${a + 8}" y="${b - 8}">${t} (${x}, ${y})</text>`; };
    box.innerHTML = `<svg viewBox="0 0 450 400" style="cursor:crosshair" role="img" aria-label="가로축 피해, 세로축 예측인 좌표평면"><defs><marker id="ap" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z"/></marker></defs>${g}<path d="M50 14V350H400" fill="none" stroke="#111"/><text x="404" y="355">피해</text><text x="58" y="12">예측</text>${ar(5, 0, '기사')}${ok ? ar(x, y, '논문') : ''}</svg>`;
    box.firstChild.onclick = e => { const r = box.firstChild.getBoundingClientRect(), a = Math.round(((e.clientX - r.left) / r.width * 450 - 50) / 56), b = Math.round((350 - (e.clientY - r.top) / r.height * 400) / 56); if (a < 0 || b < 0 || a > 6 || b > 6) return; ['d1', 'd2'].forEach((k, i) => { const v = String([a, b][i]); set(k, v); const n = el.querySelector(`[data-k=${k}]`); n.value = v; n.className = 'n'; }); draw(); };
    const c = ok && (x || y) ? C.cos([5, 0], [x, y]) : null;
    free.innerHTML = get('ok_4-2') && c !== null ? `<div class="box"><b>점을 옮겨 보기</b><br>논문의 점이 (${x}, ${y})이면 코사인은 ${f3(c)}, 각은 약 ${Math.round(C.deg(c))}°입니다. 다른 점을 눌러 보고 코사인이 그대로인 점 두 개를 찾으세요.</div>` : '';
  };
  el.addEventListener('input', e => { if (['d1', 'd2'].includes(e.target.dataset.k)) draw(); }); el.redrawPlane = draw; draw();
}
/* 단어 빼 보기 */
function dropInit(el) {
  const box = el.querySelector('[data-drop]'); let w = '', g = '';
  const rows = () => { try { return JSON.parse(get('drops') || '[]'); } catch (e) { return []; } };
  const draw = () => {
    const rs = rows(), b0 = C.both(R, 8);
    box.innerHTML = `<p>${D.words.map(x => `<button class="btn w" data-w="${x}" style="padding:4px 10px;${x === w ? 'background:var(--band)' : ''}">${x}</button>`).join(' ')}</p><p>${['커진다', '작아진다', '그대로'].map(x => `<button class="btn w" data-g="${x}" style="padding:4px 12px;${x === g ? 'background:var(--band)' : ''}"${w ? '' : ' disabled'}>${x}</button>`).join(' ')} <button class="btn" data-go${w && g ? '' : ' disabled'}>${w ? w + ' 빼 보기' : '단어를 고르세요'}</button></p>
${tbl(['뺀 단어', '내 예상', '횟수 코사인', ...(LOG() ? ['TF-IDF 코사인'] : []), '나온 곳', '예상'], [['없음', '', f3(b0.tf), ...(LOG() ? [f3(b0.tfidf)] : []), '', '']].concat(rs.map(([x, p]) => { const b = C.both(R.filter(r => r.w !== x), 8), d = b.tf - b0.tf, real = Math.abs(d) < 5e-4 ? '그대로' : d > 0 ? '커진다' : '작아진다', t = by[x].tf; return [x, p, f3(b.tf), ...(LOG() ? [f3(b.tfidf)] : []), t[0] && t[1] ? '양쪽' : t[0] ? '기사만' : '논문만', real === p ? '맞음' : '다름']; })))}${rs.length ? '<p><button class="btn w noprint" data-clr>표 비우기</button></p>' : ''}`;
    box.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { w = b.dataset.w; g = ''; draw(); }); box.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { g = b.dataset.g; draw(); });
    box.querySelector('[data-go]').onclick = () => { set('drops', JSON.stringify([...rows().filter(r => r[0] !== w), [w, g]])); w = g = ''; draw(); }; const c = box.querySelector('[data-clr]'); if (c) c.onclick = () => { set('drops', ''); draw(); };
  }; draw();
}
/* c에 대한 직선 */
function lineInit(el) {
  const L = ['피해', '주민', '대책'].map(w => [w, by[w].tf[0], by[w].tf[0] * C.idf(8, by[w].df, 'smooth')]), sl = el.querySelector('[data-c1]'), X = c => 46 + c * 460, Y = v => 270 - (v - 2.5) * 45;
  const draw = () => { const c = +sl.value, v = L.map(([w, m, b]) => [w, m * c + b]), t = [...v].sort((a, b) => b[1] - a[1])[0]; el.querySelector('[data-cv]').textContent = c; el.querySelector('[data-c2]').textContent = `${t[0]} (${f3(t[1])})`;
    el.querySelector('[data-cl]').innerHTML = `<svg viewBox="0 0 600 300" role="img" aria-label="피해, 주민, 대책의 점수를 c에 대해 그린 세 직선"><path d="M46 10V270H520" fill="none" stroke="#111"/>${[0, .5, 1].map(x => `<text x="${X(x)}" y="290" text-anchor="middle">${x}</text>`).join('')}${[3, 4, 5, 6, 7, 8].map(y => `<text x="40" y="${Y(y) + 5}" text-anchor="end">${y}</text>`).join('')}<path d="M${X(c)} 10V270" stroke="#2468b3" stroke-dasharray="4 4"/>${L.map(([w, m, b], i) => `<path d="M${X(0)} ${Y(b)}L${X(1)} ${Y(m + b)}" stroke="#111" stroke-width="1.8" stroke-dasharray="${['', '8 4', '2 4'][i]}"/><text x="${X(1) + 8}" y="${Y(m + b) + 5}">${w}</text><circle cx="${X(c)}" cy="${Y(m * c + b)}" r="4"/>`).join('')}</svg><figcaption>점수 = TF × c + 처음 점수</figcaption>`; };
  sl.oninput = draw; draw();
}

/* 맞추어 보기 */
function parse(v) { v = String(v === undefined ? '' : v).replace(/[,%\s]/g, '').replace(/[−–]/g, '-'); return v === '' || isNaN(v) ? null : +v; }
const good = (k, a) => { const v = get(k); if (a.n !== undefined) { const x = parse(v); return x !== null && Math.abs(x - a.n) <= a.t + 1e-9; } if (a.s) return a.s.includes(String(v).trim().replace(/\s+/g, ' ')); return a.p.includes(v); };
function check(el, st) {
  let n = 0, ok = 0, empty = 0;
  el.querySelectorAll('[data-k],[data-pk]').forEach(i => { const k = i.dataset.k || i.dataset.pk, a = A[k]; if (!a) return; n++; const base = i.className.replace(/ (ok|no)\b/g, ''); if (get(k) === '') { empty++; i.className = base; return; } const g = good(k, a); if (g) ok++; i.className = base + (g ? ' ok' : ' no'); });
  const m = el.querySelector('.chk .msg'), all = ok === n; m.className = 'msg ' + (all ? 'good' : n - ok - empty ? 'bad' : ''); m.textContent = all ? '모두 맞습니다.' : `${n}칸 가운데 ${ok}칸이 맞습니다.${empty ? ` 빈칸이 ${empty}칸 있습니다.` : ''}${n - ok - empty ? ' 빨간 칸을 다시 보세요.' : ''}`;
  if (all) set('ok_' + st.id, '1'); else st.miss = (st.miss || 0) + 1;
  if (all && el.redrawPlane) el.redrawPlane(); if (all && st.after) st.after(el);
  let h = el.querySelector('.hint'); if (!all && st.miss > 1 && st.hint && !h) { h = document.createElement('p'); h.className = 'hint'; h.textContent = '힌트. ' + st.hint; el.querySelector('.chk').after(h); }
}
const fill = (el, st) => { Object.entries(A).forEach(([k, a]) => { if (el.querySelector(`[data-k="${k}"],[data-pk="${k}"]`)) set(k, a.n !== undefined ? f3(a.n) : a.s ? a.s[0] : a.p[0]); }); show(st.id); const e = document.querySelector('#step .step'); if (e.querySelector('.chk')) check(e, st); };
/* 글에 들어갈 것을 세어 준다. 맞고 틀림은 말하지 않는다 */
function need(el) { el.querySelectorAll('[data-need]').forEach(p => { const t = get(p.dataset.need), o = []; const d = p.dataset; if (d.words) d.words.split(',').forEach(w => o.push([w, t.includes(w)])); if (d.num) o.push(['숫자', /[0-9]|[한두세네] (편|번|명)|서른/.test(t)]); if (d.word2) o.push(['단어 두 개', D.words.filter(w => t.includes(w)).length >= 2]); if (d.field) o.push(['분야', /자연|기술|제도/.test(t)]); const s = t.split(/[.?!]\s|[.?!]$/).filter(x => x.trim()).length; if (d.max) o.push([`${d.max}문장 이내`, s > 0 && s <= +d.max]); p.textContent = '들어 있나요?  ' + o.map(([a, b]) => `${a} ${b ? '있음' : '아직'}`.replace('이내 있음', '이내').replace('이내 아직', '이내로')).join('  /  '); }); }

/* 연수용 도움 칸 */
function pd(st) { const P = window.PD; if (EMB || !PDON || !P) return ''; const r = P.lessons.flatMap(l => l.rows.map(r => ({ ...r, l: l.name }))).filter(r => r.ids.includes(st.id)); const a = P.ans[st.id]; if (!r.length && !a) return ''; return `<aside class="pd noprint"><h3>수업에서는</h3>${r.map(r => `<dl><dt>시간</dt><dd>${r.l} ${r.f}~${r.t}분, 화면 ${r.scr}</dd><dt>발문</dt><dd>${r.ask}</dd>${r.expect ? `<dt>예상 반응</dt><dd>${r.expect}</dd>` : ''}${r.hint ? `<dt>막힐 때</dt><dd>${r.hint}</dd>` : ''}</dl>`).join('<hr>')}${a ? `<details><summary>예시 답 보기</summary><div class="ans">${a}</div></details>` : ''}${st.html.toString().includes('chk') || /chk/.test(st.src || '') ? '<p><button class="btn w" data-act="fill">계산 답 채우기</button></p>' : ''}</aside>`; }

const tabs = [['0', '시작'], ['1', '1차시 역사'], ['2', '2차시 국어'], ['3', '3차시 수학'], ['4', '4차시 수학'], ['5', '5차시 함께'], ['6', '심화'], ['r', '내 기록']];
function bind(el, st) {
  el.querySelectorAll('[data-k]').forEach(i => i.addEventListener('input', () => { set(i.dataset.k, i.value.trim() === '' ? '' : i.value); i.className = i.className.replace(/ (ok|no)\b/g, ''); const o = el.querySelector(`[data-out="${i.dataset.k}"]`); if (o) o.textContent = i.value; need(el); el.querySelectorAll('[data-pct]').forEach(p => { const x = parse(get(p.dataset.pct)); p.textContent = x ? (x / NW.N * 100).toFixed(1) + '%' : ''; }); }));
  el.querySelectorAll('.pick input[type=radio]').forEach(i => i.addEventListener('change', () => { set(i.name, i.value); i.closest('.pick').className = 'pick'; const s = el.querySelector(`[data-show="${i.name}"]`); if (s) s.hidden = false; const o = el.querySelector('[data-out=code]'); if (o) o.textContent = code(); if ((st.redraw || []).includes(i.name)) show(st.id, 1); else if (st.id === '4-5') st.after(el); }));
  el.querySelectorAll('[data-c]').forEach(i => i.addEventListener('change', () => set(i.dataset.c, i.checked ? '1' : '')));
  el.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act; if (a === 'check') check(el, st); if (a === 'fill') fill(el, st); if (a === 'copy') { const done = () => { b.textContent = '복사했습니다'; }; if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.t).then(done, () => prompt('제목을 복사하세요', b.dataset.t)); else prompt('제목을 복사하세요', b.dataset.t); } });
  if (st.init) st.init(el); if (st.after && (get('ok_' + st.id) || st.id === '4-5')) st.after(el); need(el); el.querySelectorAll('[data-pct]').forEach(p => { const x = parse(get(p.dataset.pct)); p.textContent = x ? (x / NW.N * 100).toFixed(1) + '%' : ''; });
}
const body = st => `<div class="step" data-id="${st.id}"><div class="band"><h2>${st.name}</h2><small>${st.sheet}</small></div>${pd(st)}${st.html()}</div>`;
function show(id, keep) {
  const box = document.getElementById('step'), i = steps.findIndex(s => s.id === id), t = id[0]; A = {}; document.body.dataset.ch = t;
  document.getElementById('tabs').innerHTML = tabs.map(([k, n]) => `<button data-go="${k === 'r' ? 'r' : steps.find(s => s.id[0] === k).id}" aria-current="${k === t}">${n}</button>`).join('');
  document.getElementById('nums').innerHTML = steps.filter(s => s.id[0] === t).map(s => `<li><button data-go="${s.id}" aria-current="${s.id === id}">${s.name}${get('ok_' + s.id) ? ' ✓' : ''}</button></li>`).join('');
  if (i < 0) {
    const used = steps.filter(s => { const h = s.html(); const ks = [...h.matchAll(/(?:data-k|data-pk|data-c)="([^"]+)"/g)].map(m => m[1]); return ks.some(k => get(k) !== ''); });
    box.innerHTML = `<div class="band noprint"><h2>내 기록</h2></div><p class="noprint">쓴 내용은 이 기기에만 있습니다. 종이로 내거나 PDF로 저장하려면 인쇄를 누르세요.</p><p class="noprint"><button class="btn" id="prt">인쇄하기</button> <button class="btn w" id="clr">모두 지우기</button></p>${used.length ? used.map(body).join('') : '<p>아직 쓴 내용이 없습니다.</p>'}`;
    box.querySelectorAll('.step').forEach(e => { bind(e, steps.find(s => s.id === e.dataset.id)); e.querySelectorAll('.pd,.chk').forEach(x => x.remove()); });
    document.getElementById('prt').onclick = () => print(); document.getElementById('clr').onclick = () => { if (confirm('이 기기에 쓴 내용을 모두 지웁니다. 되돌릴 수 없습니다.')) { S = {}; save(); show('0-1'); } };
  } else {
    const st = steps[i], p = steps[i - 1], n = steps[i + 1];
    box.innerHTML = body(st) + `<div class="move">${p ? `<button class="btn w" data-go="${p.id}">이전 활동</button>` : '<span></span>'}${n ? `<button class="btn" data-go="${n.id}">다음 활동</button>` : `<button class="btn" data-go="r">내 기록 보기</button>`}</div>`;
    bind(box.querySelector('.step'), st);
  }
  if (location.hash.slice(1) !== id) history.pushState(null, '', '#' + id); if (!keep) scrollTo(0, 0);
}
document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b && b.dataset.go && (b.closest('.top,.nums,.move'))) show(b.dataset.go); });
/* 진행 화면 안에 끼워졌을 때. 넘기는 글쇠를 바깥으로 알리고, 답 채우기를 받는다 */
if (EMB) {
  document.body.classList.add('embed');
  addEventListener('keydown', e => { const f = /INPUT|TEXTAREA|SELECT/.test(e.target.tagName); const c = { PageDown: 'next', PageUp: 'prev', ArrowRight: f ? '' : 'next', ArrowLeft: f ? '' : 'prev' }[e.key]; if (c) { e.preventDefault(); parent.postMessage({ rain: c }, '*'); } });
  addEventListener('message', e => { if (e.source === parent && e.data && e.data.rain === 'fill') { const el = document.querySelector('.step'); if (el) fill(el, steps.find(s => s.id === el.dataset.id)); } });
}
const go = () => { const h = location.hash.slice(1); show(h === 'r' || steps.some(s => s.id === h) ? h : '0-1'); };
addEventListener('popstate', go); addEventListener('hashchange', go);
if (PDON) { document.title = '같은 비, 다른 말 (연수)'; document.querySelector('.name').textContent = '같은 비, 다른 말 (연수)'; const s = document.createElement('script'); s.src = 'pd.js'; s.onload = s.onerror = go; document.body.append(s); } else { document.querySelector('.name').href = '#0-1'; go(); }
})();
