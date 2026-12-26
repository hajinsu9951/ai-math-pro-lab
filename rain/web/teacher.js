(() => {
const P = window.PD.lessons, D = Data, $ = id => document.getElementById(id), KEY = 'rain-web-t';
let st = {}; try { st = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { st = {}; }
let L = Math.min(st.L || 0, P.length - 1), i = Math.min(st.i || 0, P[L].rows.length - 1), left = 0, end = 0, run = false, open = false;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ L, i, codes: $('codes').value })); } catch (e) { /* 저장이 막힌 브라우저 */ } };
const mm = s => (s < 0 ? '+' : '') + Math.floor(Math.abs(s) / 60) + ':' + String(Math.abs(s) % 60).padStart(2, '0');
const page = r => `class.html#${r.ids[0]}`;
function tick() { if (run) left = Math.round((end - Date.now()) / 1000); $('clock').textContent = mm(left); $('clock').className = 'clock' + (left < 0 ? ' over' : ''); $('go').textContent = run ? '멈춤' : '시작'; }
function put(j, keep) {
  i = j; const r = P[L].rows[i]; left = (r.t - r.f) * 60; if (keep && run) end = Date.now() + left * 1000; else run = false;
  $('act').textContent = r.act; $('meta').textContent = `${P[L].name} ${r.f}~${r.t}분, 활동지 ${r.sheet}, 화면 ${r.scr}`; $('ask').textContent = r.ask;
  const a = r.ids.map(k => window.PD.ans[k]).filter(Boolean);
  $('help').innerHTML = `${r.expect ? `<p><b>예상 반응</b> ${r.expect}</p>` : ''}${r.hint ? `<p><b>막힐 때</b> ${r.hint}</p>` : ''}${a.length ? `<details><summary>예시 답 보기</summary><div class="ans">${a.map(x => `<p>${x}</p>`).join('')}</div></details>` : ''}`;
  rows(); tick(); save();
}
function rows() { $('rows').innerHTML = P[L].rows.map((r, j) => `<tr data-j="${j}" aria-current="${j === i}"><td>${r.f}~${r.t}</td><td class="l"><button class="tok" data-j="${j}">${r.act}</button></td><td>${r.sheet}</td><td>${r.scr}</td><td><a href="${page(r)}" target="_blank">열기</a></td></tr>`).join(''); }
function tabs() { $('tabs').innerHTML = P.map((l, j) => `<button data-l="${j}" aria-current="${j === L}">${l.name}</button>`).join(''); }
$('tabs').onclick = e => { const b = e.target.closest('[data-l]'); if (b) { L = +b.dataset.l; tabs(); put(0); } };
$('rows').onclick = e => { if (e.target.closest('a')) return; const r = e.target.closest('[data-j]'); if (r) put(+r.dataset.j); };
$('go').onclick = () => { if (run) { left = Math.round((end - Date.now()) / 1000); run = false; } else { end = Date.now() + left * 1000; run = true; } tick(); };
$('next').onclick = () => { if (i < P[L].rows.length - 1) put(i + 1, 1); }; $('prev').onclick = () => { if (i) put(i - 1, 1); };
$('plus').onclick = () => { if (run) end += 60000; else left += 60; tick(); };
$('full').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else if ($('now').requestFullscreen) $('now').requestFullscreen(); };
document.addEventListener('fullscreenchange', () => { $('full').textContent = document.fullscreenElement ? '작게 보기' : '크게 보기'; });
$('tip').onclick = () => { open = !open; $('help').hidden = !open; $('tip').setAttribute('aria-expanded', open); };
/* 모둠 코드 모으기 */
function agg() {
  const F = ['', '자연', '기술', '제도'], all = $('codes').value.split(/\s+/).filter(Boolean), ok = all.map(x => x.match(/^(\d{2,3}|--)-([0-3]{6})$/)).filter(x => x && (x[1] === '--' || +x[1] <= 100)), g = ok.filter(x => x[1] !== '--').map(x => +x[1] / 100).sort((a, b) => a - b);
  const bad = all.length - ok.length; save(); if (!all.length) { $('agg').innerHTML = ''; return; }
  const X = v => 30 + v * 540, seen = {}, v0 = Calc.both(Calc.table(D.docs, D.words), 8).tf;
  $('agg').innerHTML = `${bad ? `<p class="msg bad">읽지 못한 코드가 ${bad}개 있습니다. 두 자리 수, -, 여섯 자리 수인지 보세요.</p>` : ''}${g.length ? `<figure><svg viewBox="0 0 600 150" role="img" aria-label="모둠이 어림한 닮은 정도의 점그림"><path d="M30 110H575" stroke="#111"/>${[0, .2, .4, .6, .8, 1].map(t => `<path d="M${X(t)} 110v6" stroke="#111"/><text x="${X(t)}" y="132" text-anchor="middle">${t}</text>`).join('')}${g.map(v => { const k = Math.round(v * 40); seen[k] = (seen[k] || 0) + 1; return `<circle cx="${X(k / 40)}" cy="${110 - seen[k] * 13}" r="5.5"/>`; }).join('')}<g id="real" hidden><path d="M${X(v0)} 10V110" stroke="#2468b3" stroke-width="2" stroke-dasharray="5 4"/><text x="${X(v0) + 6}" y="20">구한 값 ${Calc.fix(v0)}</text></g></svg><figcaption>모둠 ${g.length}곳의 어림 (0.025 간격으로 묶음)</figcaption></figure><p><button class="btn w noprint" id="show">4차시에 구한 값 보기</button></p>` : ''}${ok.length ? `<div class="tw"><table><thead><tr><th>쪽지</th><th>자연</th><th>기술</th><th>제도</th></tr></thead><tbody>${D.causes.map((c, k) => { const n = [1, 2, 3].map(f => ok.filter(x => +x[2][k] === f).length), m = n.filter(x => x).length; return `<tr><td class="l">${D.marks[k]} ${c}${m > 1 ? ' <b>(갈림)</b>' : ''}</td>${n.map(x => `<td>${x || ''}</td>`).join('')}</tr>`; }).join('')}</tbody></table></div><p>갈린 쪽지부터 이유를 들어 보세요.</p>` : ''}`;
  const b = $('show'), r = document.getElementById('real'); if (r) r.style.display = 'none'; if (b) b.onclick = () => { r.style.display = ''; b.disabled = true; };
}
$('codes').value = st.codes || ''; $('codes').oninput = agg; tabs(); put(i); agg(); setInterval(tick, 500);
})();
