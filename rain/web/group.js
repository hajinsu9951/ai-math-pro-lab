/* 모둠의 어림과 분류 모으기 */
(() => {
const D = Data, $ = id => document.getElementById(id), KEY = 'rain-web-t';
if (/embed=1/.test(location.search)) { document.body.classList.add('embed'); addEventListener('keydown', e => { const c = { PageDown: 'next', PageUp: 'prev' }[e.key]; if (c) { e.preventDefault(); parent.postMessage({ rain: c }, '*'); } }); }
let st = {}; try { st = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { st = {}; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ codes: $('codes').value })); } catch (e) { /* 저장이 막힌 브라우저 */ } };
function agg() {
  const F = ['', '자연', '기술', '제도'], all = $('codes').value.split(/\s+/).filter(Boolean), ok = all.map(x => x.match(/^(\d{2,3}|--)-([0-3]{6})$/)).filter(x => x && (x[1] === '--' || +x[1] <= 100)), g = ok.filter(x => x[1] !== '--').map(x => +x[1] / 100).sort((a, b) => a - b);
  const bad = all.length - ok.length; save(); if (!all.length) { $('agg').innerHTML = ''; return; }
  const X = v => 30 + v * 540, seen = {}, v0 = Calc.both(Calc.table(D.docs, D.words), 8).tf;
  $('agg').innerHTML = `${bad ? `<p class="msg bad">읽지 못한 코드가 ${bad}개 있습니다. 두 자리 수, -, 여섯 자리 수인지 보세요.</p>` : ''}${g.length ? `<figure><svg viewBox="0 0 600 150" role="img" aria-label="모둠이 어림한 닮은 정도의 점그림"><path d="M30 110H575" stroke="#111"/>${[0, .2, .4, .6, .8, 1].map(t => `<path d="M${X(t)} 110v6" stroke="#111"/><text x="${X(t)}" y="132" text-anchor="middle">${t}</text>`).join('')}${g.map(v => { const k = Math.round(v * 40); seen[k] = (seen[k] || 0) + 1; return `<circle cx="${X(k / 40)}" cy="${110 - seen[k] * 13}" r="5.5"/>`; }).join('')}<g id="real" hidden><path d="M${X(v0)} 10V110" stroke="#2468b3" stroke-width="2" stroke-dasharray="5 4"/><text x="${X(v0) + 6}" y="20">구한 값 ${Calc.fix(v0)}</text></g></svg><figcaption>모둠 ${g.length}곳의 어림 (0.025 간격으로 묶음)</figcaption></figure><p><button class="btn w noprint" id="show">4차시에 구한 값 보기</button></p>` : ''}${ok.length ? `<div class="tw"><table><thead><tr><th>쪽지</th><th>자연</th><th>기술</th><th>제도</th></tr></thead><tbody>${D.causes.map((c, k) => { const n = [1, 2, 3].map(f => ok.filter(x => +x[2][k] === f).length), m = n.filter(x => x).length; return `<tr><td class="l">${D.marks[k]} ${c}${m > 1 ? ' <b>(갈림)</b>' : ''}</td>${n.map(x => `<td>${x || ''}</td>`).join('')}</tr>`; }).join('')}</tbody></table></div><p>갈린 쪽지부터 이유를 들어 보세요.</p>` : ''}`;
  const b = $('show'), r = document.getElementById('real'); if (r) r.style.display = 'none'; if (b) b.onclick = () => { r.style.display = ''; b.disabled = true; };
}
$('codes').value = st.codes || ''; $('codes').oninput = agg; agg();
})();
