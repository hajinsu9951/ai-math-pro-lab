(() => {
const C = Calc, $ = id => document.getElementById(id), KEY = 'rain-web-tool', f = x => C.fix(x);
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const blank = () => ({ g: ['기사', '논문'], docs: [0, 0, 1, 1].map(g => ({ g, text: '' })), words: Array(12).fill(''), kind: 'log' });
let S; try { S = JSON.parse(localStorage.getItem(KEY)) || blank(); } catch (e) { S = blank(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* 저장이 막힌 브라우저 */ } };
const fill = a => [...a, ...Array(12 - a.length).fill('')];
const sets = [['침수 글 여덟 편 넣기', Data.docs, Data.words]];
$('load').innerHTML = sets.map((s, i) => `<button class="btn w" data-s="${i}">${s[0]}</button>`).join(' ');
const has = () => S.docs.some(d => d.text.trim()) || S.words.some(w => w.trim());
$('load').onclick = e => { const b = e.target.closest('[data-s]'); if (!b || (has() && !confirm('지금 넣은 글과 단어를 바꿉니다.'))) return; const s = sets[b.dataset.s]; S = { ...blank(), docs: s[1].map(d => ({ g: d.g, text: d.text })), words: fill(s[2]), kind: S.kind }; draw(); };
$('clear').onclick = () => { if (!has() || confirm('넣은 글과 단어를 모두 지웁니다.')) { S = blank(); draw(); } };
$('more').onclick = () => { if (S.docs.length < 10) { S.docs.push({ g: S.docs.length % 2, text: '' }); draw(); } };
function draw() {
  $('ga').value = S.g[0]; $('gb').value = S.g[1]; $('kind').value = S.kind;
  $('docs').innerHTML = S.docs.map((d, i) => `<div class="doc"><p style="margin:0 0 6px"><b style="display:inline">글 ${i + 1}</b> <select data-g="${i}" aria-label="글 ${i + 1}의 묶음">${S.g.map((n, k) => `<option value="${k}"${k === d.g ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select>${S.docs.length > 4 ? ` <button class="btn w noprint" data-del="${i}" style="min-height:34px;padding:2px 10px">빼기</button>` : ''}</p><textarea data-d="${i}" aria-label="글 ${i + 1}" style="min-height:120px">${esc(d.text)}</textarea></div>`).join('');
  $('words').innerHTML = S.words.map((w, i) => `<input data-w="${i}" value="${esc(w)}" aria-label="단어 ${i + 1}" style="width:7em">`).join(''); $('more').disabled = S.docs.length >= 10; calc();
}
/* 띄어쓰기로 자르고 흔한 조사를 떼어 본 말. 고르는 일은 사람이 한다 */
const JOSA = /(으로|에서|에게|까지|부터|처럼|보다|이|가|을|를|은|는|에|의|로|와|과|도)$/;
function cand() { const n = {}; S.docs.forEach(d => { d.text.split(/[\s.,!?'"()「」]+/).forEach(t => { const w = t.length > 2 ? t.replace(JOSA, '') : t; if (w.length > 1) n[w] = 1; }); }); const all = S.docs.map(d => d.text).join('\n'); return Object.keys(n).map(w => [w, C.count(all, w)]).filter(x => x[1] > 1 && !S.words.includes(x[0])).sort((a, b) => b[1] - a[1]).slice(0, 24); }
function calc() {
  save(); const cs = cand(); $('cand').innerHTML = cs.length ? `<p>${cs.map(([w, n]) => `<button class="btn w noprint" data-c="${esc(w)}" style="min-height:36px;padding:3px 10px">${esc(w)} ${n}</button>`).join(' ')}</p>` : '';
  const docs = S.docs.filter(d => d.text.trim()), ws = [...new Set(S.words.map(w => w.trim()).filter(Boolean))], N = docs.length, out = $('out'), n0 = docs.filter(d => !d.g).length;
  if (N < 4 || !n0 || n0 === N || ws.length < 2) { out.innerHTML = `<div class="box">${N < 4 ? `글이 ${N}편입니다. 네 편부터 구할 수 있습니다.` : !n0 || n0 === N ? '두 묶음에 글이 한 편 이상씩 있어야 합니다.' : '단어를 두 개 이상 넣으세요.'}</div>`; return; }
  const R = C.table(docs, ws), k = R.map(r => C.idf(N, r.df, S.kind)), T = R.map((r, i) => r.tf.map(x => x * k[i])), b = C.both(R, N, S.kind), none = R.filter(r => !r.df).map(r => r.w);
  const top = (g, v) => { const s = R.map((r, i) => v(r, i, g)), m = Math.max(...s); return m > 0 ? R.filter((r, i) => m - s[i] < 1e-9).map(r => esc(r.w)).join(', ') + ` (${f(m)})` : '없음'; }, nm = S.g.map(esc);
  out.innerHTML = `${none.length ? `<p class="msg bad">어느 글에도 없는 단어: ${esc(none.join(', '))}</p>` : ''}
<h3>단어 표 (글 ${N}편)</h3><div class="tw big"><table id="tb"><thead><tr><th>단어</th>${docs.map((d, i) => `<th>${nm[d.g]} ${docs.slice(0, i + 1).filter(x => x.g === d.g).length}</th>`).join('')}<th>${nm[0]} TF</th><th>${nm[1]} TF</th><th>DF</th><th>IDF</th><th>${nm[0]} TF-IDF</th><th>${nm[1]} TF-IDF</th></tr></thead><tbody>${R.map((r, i) => `<tr><th scope="row">${esc(r.w)}</th>${r.c.map(x => `<td>${x}</td>`).join('')}<td>${r.tf[0]}</td><td>${r.tf[1]}</td><td>${r.df}</td><td>${f(k[i])}</td><td>${f(T[i][0])}</td><td>${f(T[i][1])}</td></tr>`).join('')}</tbody></table></div>
<p class="noprint"><button class="btn w" id="copy">표 복사하기</button> <span class="msg" role="status" id="cm"></span></p>
<div class="tw"><table><thead><tr><th></th><th>횟수 1위</th><th>TF-IDF 1위</th></tr></thead><tbody>${[0, 1].map(g => `<tr><th scope="row">${nm[g]}</th><td>${top(g, (r, i, g) => r.tf[g])}</td><td>${top(g, (r, i, g) => T[i][g])}</td></tr>`).join('')}</tbody></table></div>
<h3>코사인</h3><div class="two"><div class="box">횟수<br><span class="val">${f(b.tf)}</span></div><div class="box">TF-IDF<br><span class="val">${f(b.tfidf)}</span></div></div>
<h3>단어를 하나씩 뺀 값</h3><div class="tw"><table><thead><tr><th>뺀 단어</th><th>횟수 코사인</th><th>TF-IDF 코사인</th></tr></thead><tbody>${R.map((r, i) => { const q = C.both(R.filter((_, j) => j !== i), N, S.kind); return `<tr><th scope="row">${esc(r.w)}</th><td>${f(q.tf)}</td><td>${f(q.tfidf)}</td></tr>`; }).join('')}</tbody></table></div>
<p class="sm">글과 단어를 바꾸면 값도 바뀝니다. 보고서에는 글의 수, 단어를 센 방법, IDF의 식을 함께 적으세요.</p>`;
  $('copy').onclick = () => { const t = [...$('tb').rows].map(r => [...r.cells].map(c => c.textContent).join('\t')).join('\n'), ok = () => { $('cm').textContent = '복사했습니다. 엑셀이나 한글에 붙여 넣으세요.'; }; if (navigator.clipboard && isSecureContext) navigator.clipboard.writeText(t).then(ok, old); else old(); function old() { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); ok(); } };
}
let tm; const later = () => { clearTimeout(tm); tm = setTimeout(calc, 250); };
$('docs').addEventListener('input', e => { if (e.target.dataset.d) { S.docs[e.target.dataset.d].text = e.target.value; later(); } if (e.target.dataset.g) { S.docs[e.target.dataset.g].g = +e.target.value; calc(); } });
$('docs').addEventListener('click', e => { const b = e.target.closest('[data-del]'); if (b && (!S.docs[b.dataset.del].text.trim() || confirm('이 글을 뺍니다.'))) { S.docs.splice(+b.dataset.del, 1); draw(); } });
$('words').addEventListener('input', e => { S.words[e.target.dataset.w] = e.target.value; later(); });
$('cand').onclick = e => { const b = e.target.closest('[data-c]'), i = S.words.findIndex(w => !w.trim()); if (!b) return; if (i < 0) { alert('단어 칸 열두 개가 찼습니다. 하나를 지우고 넣으세요.'); return; } S.words[i] = b.dataset.c; draw(); };
$('kind').onchange = e => { S.kind = e.target.value; calc(); }; ['ga', 'gb'].forEach((k, i) => { $(k).onchange = e => { S.g[i] = e.target.value.trim() || ['기사', '논문'][i]; draw(); }; });
draw();
})();
/* 진행 화면 안에 끼워졌을 때 */
if (/embed=1/.test(location.search)) { document.body.classList.add('embed'); addEventListener('keydown', e => { const c = { PageDown: 'next', PageUp: 'prev' }[e.key]; if (c) { e.preventDefault(); parent.postMessage({ rain: c }, '*'); } }); }
