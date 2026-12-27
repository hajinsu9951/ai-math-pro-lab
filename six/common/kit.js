/* 활동 화면의 공통 틀. 이미지 복원과 참고자료 세 웹이 함께 쓴다.
   ?pd=1이면 시간, 발문, 예시 답을 함께 보인다. ?embed=1이면 진행 화면에 끼운다 */
window.CL = (() => {
const C = window.KIT, Q0 = new URLSearchParams(location.search), PDON = Q0.get('pd') === '1', EMB = Q0.get('embed') === '1', KEY = C.key + (PDON ? '-pd' : '');
let S = {}; try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* 저장이 막힌 브라우저 */ } };
const get = k => S[k] === undefined ? '' : S[k], set = (k, v) => { if (v === '' || v === null) delete S[k]; else S[k] = v; save(); };
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const parse = v => { v = String(v === undefined ? '' : v).replace(/[,\s+]/g, '').replace(/[−–]/g, '-'); return v === '' || isNaN(v) ? null : +v; };
const m = v => { const s = String(v); return s[0] === '-' ? '−' + s.slice(1) : s; };
/* fx(12.345, 2) = 12.35, 음수 부호는 −로. c를 주면 천 단위 쉼표 */
const fx = (v, d = 2, c) => { let r = Math.abs(v).toFixed(d); if (+r === 0) v = 0; if (c !== 0) { const p = r.split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+$)/g, ','); r = p.join('.'); } return (v < 0 ? '−' : '') + r; };

/* 입력칸. A에 답을 두고 「맞추어 보기」에서만 쓴다. e는 허용 오차 */
let A = {}; const lab = l => l ? ` aria-label="${esc(l)}"` : '';
const num = (k, a, l, e) => { if (a !== undefined) A[k] = { n: a, e: e || 0 }; return `<input class="n" autocomplete="off" inputmode="text" data-k="${k}" value="${esc(get(k))}"${lab(l)}>`; };
const area = (k, l, ph) => `<textarea data-k="${k}"${lab(l)}${ph ? ` placeholder="${esc(ph)}"` : ''}>${esc(get(k))}</textarea>`;
const pick = (k, o, l, a) => { if (a !== undefined) A[k] = { p: a }; return `<span class="pick" role="radiogroup" data-pk="${k}"${lab(l)}>${o.map(v => `<label><input type="radio" name="${k}" value="${esc(v)}"${get(k) === v ? ' checked' : ''}><span>${esc(v)}</span></label>`).join('')}</span>`; };
const tbl = (h, rows, c = '') => `<div class="tw ${c}"><table>${h ? `<thead><tr>${h.map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead>` : ''}<tbody>${rows.map(r => `<tr>${r.map((x, i) => i ? `<td>${x}</td>` : `<th scope="row">${x}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const chk = '<div class="chk noprint"><button class="btn" data-act="check">맞추어 보기</button><span class="msg" role="status"></span></div>';
const rng = (k, a, b, s, d, l) => `<input type="range" data-r="${k}" min="${a}" max="${b}" step="${s}" value="${get(k) === '' ? d : get(k)}"${lab(l)}>`;

/* 막대 여러 줄: [이름표, 이름, 처음, 끝, 한 칸, 기본값] */
const ctl = (...r) => `<div class="ctl2">${r.map(([k, n, a, b, st, d]) => `<label>${n}${rng(k, a, b, st, d, n.replace(/<[^>]+>/g, ''))}<output data-o="${k}"></output></label>`).join('')}</div>`;
/* 막대가 움직일 때마다 f(값들)을 부르고, 돌려준 글자를 막대 옆에 쓴다 */
const live = (el, ks, f) => { const run = () => { const v = ks.map(k => +el.querySelector(`[data-r="${k}"]`).value), o = f(...v) || {}; ks.forEach((k, i) => { const e = el.querySelector(`[data-o="${k}"]`); if (e) e.innerHTML = o[k] ?? m(v[i]); }); }; ks.forEach(k => el.querySelector(`[data-r="${k}"]`).addEventListener('input', run)); run(); return run; };
const put = (el, k, v) => { const e = el.querySelector(`[data-r="${k}"]`); e.value = v; e.dispatchEvent(new Event('input')); };
/* 단추 가운데 하나 고르기. f(고른 값) */
const seg = (el, sel, f, first = 1) => { const b = [...el.querySelectorAll(sel + ' button')], go = x => { b.forEach(y => y.setAttribute('aria-pressed', y === x)); f(x.dataset.q); }; b.forEach(x => { x.onclick = () => go(x); }); if (first) go(b[0]); };
const btns = (a, c) => `<div class="seg ${c}">${a.map(([v, n]) => `<button data-q="${v}">${n}</button>`).join('')}</div>`;
const iv = t => `<span class="iv">${t}</span>`, fr = (a, b) => `<span class="frac"><b>${a}</b><b>${b}</b></span>`, vals = a => `<ul class="vals">${a.map(([n, v]) => `<li><small>${n}</small><b>${v}</b></li>`).join('')}</ul>`;
const steps = [], S_ = (id, name, sheet, html, o = {}) => steps.push({ id, name, sheet, html, ...o });
const good = (k, a) => { const v = get(k); if (a.n !== undefined) { const x = parse(v); return x !== null && Math.abs(x - a.n) <= a.e + 1e-9; } return v === a.p; };
function check(el, st) {
  let n = 0, ok = 0, empty = 0;
  el.querySelectorAll('[data-k],[data-pk]').forEach(i => { const k = i.dataset.k || i.dataset.pk, a = A[k]; if (!a) return; n++; const base = i.className.replace(/ ?\b(ok|no)\b/g, ''); if (get(k) === '') { empty++; i.className = base; return; } const g = good(k, a); if (g) ok++; i.className = base + (g ? ' ok' : ' no'); });
  const q = el.querySelector('.chk .msg'), all = ok === n, bad = n - ok - empty; q.className = 'msg ' + (all ? 'good' : bad ? 'bad' : ''); q.textContent = all ? '모두 맞습니다.' : `${n}칸 가운데 ${ok}칸이 맞습니다.${empty ? ` 빈칸이 ${empty}칸 있습니다.` : ''}${bad ? ' 빨간 밑줄이 있는 곳을 다시 보세요.' : ''}`;
  if (all) { set('ok_' + st.id, '1'); el.classList.add('done'); } else st.miss = (st.miss || 0) + 1;
  let h = el.querySelector('.hint'); if (!all && st.miss > 1 && st.hint && !h) { h = document.createElement('p'); h.className = 'hint'; h.textContent = '힌트. ' + st.hint; el.querySelector('.chk').after(h); }
}
const fill = (el, st) => { Object.entries(A).forEach(([k, a]) => { if (el.querySelector(`[data-k="${k}"],[data-pk="${k}"]`)) set(k, a.n !== undefined ? m(a.n) : a.p); }); show(st.id, 1); const e = document.querySelector('#step .step'); if (e.querySelector('.chk')) check(e, st); };
function pd(st) { const D = window.PD; if (EMB || !PDON || !D) return ''; const r = D.lessons.flatMap(l => l.rows.map(r => ({ ...r, l: l.name }))).filter(r => r.ids.includes(st.id)), a = D.ans[st.id]; if (!r.length && !a) return ''; return `<aside class="pd noprint"><h3>수업에서는</h3>${r.map(r => `<dl>${r.t ? `<dt>시간</dt><dd>${r.l} ${r.f}~${r.t}분</dd>` : ''}<dt>발문</dt><dd>${r.ask}</dd>${r.expect ? `<dt>예상 반응</dt><dd>${r.expect}</dd>` : ''}${r.hint ? `<dt>막힐 때</dt><dd>${r.hint}</dd>` : ''}${r.see ? `<dt>살필 것</dt><dd>${r.see}</dd>` : ''}</dl>`).join('<hr>')}${a ? `<details><summary>예시 답 보기</summary><div class="ans">${a}</div></details>` : ''}${/data-act="check"/.test(st.html()) ? '<p><button class="btn w" data-act="fill">계산 답 채우기</button></p>' : ''}</aside>`; }
function bind(el, st) {
  el.querySelectorAll('[data-k]').forEach(i => i.addEventListener('input', () => { set(i.dataset.k, i.value.trim() === '' ? '' : i.value); i.className = i.className.replace(/ ?\b(ok|no)\b/g, ''); }));
  el.querySelectorAll('.pick input[type=radio]').forEach(i => i.addEventListener('change', () => { set(i.name, i.value); i.closest('.pick').className = 'pick'; }));
  el.querySelectorAll('[data-r]').forEach(i => i.addEventListener('input', () => set(i.dataset.r, i.value)));
  el.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b) return; if (b.dataset.act === 'check') check(el, st); if (b.dataset.act === 'fill') fill(el, st); });
  if (st.init) st.init(el, st);
}
const body = st => `<div class="step" data-id="${st.id}"><div class="band"><h2>${st.name}</h2>${st.sheet ? `<small>${st.sheet}</small>` : ''}</div>${pd(st)}${st.html()}</div>`;
function show(id, keep) {
  const box = document.getElementById('step'), i = steps.findIndex(s => s.id === id), t = id[0]; A = {}; document.body.dataset.ch = t;
  const tabs = [...C.tabs.filter(t => steps.some(s => s.id[0] === t[0])), ['r', '내 기록']];
  document.getElementById('tabs').innerHTML = tabs.map(([k, n]) => `<button data-go="${k === 'r' ? 'r' : steps.find(s => s.id[0] === k).id}" aria-current="${k === t}">${n}</button>`).join('');
  document.getElementById('nums').innerHTML = steps.filter(s => s.id[0] === t).map(s => `<li><button data-go="${s.id}" aria-current="${s.id === id}">${s.name}${get('ok_' + s.id) ? ' ✓' : ''}</button></li>`).join('');
  if (i < 0) {
    const used = steps.filter(s => [...s.html().matchAll(/(?:data-k|data-pk)="([^"]+)"/g)].some(x => get(x[1]) !== ''));
    box.innerHTML = `<div class="band noprint"><h2>내 기록</h2></div><p class="noprint">쓴 내용은 이 기기에만 있습니다. 종이로 내거나 PDF로 저장하려면 인쇄를 누르세요.</p><p class="noprint"><button class="btn" id="prt">인쇄하기</button> <button class="btn w" id="clr">모두 지우기</button></p>${used.length ? used.map(body).join('') : '<p>아직 쓴 내용이 없습니다.</p>'}`;
    box.querySelectorAll('.step').forEach(e => { bind(e, steps.find(s => s.id === e.dataset.id)); e.querySelectorAll('.pd,.chk').forEach(x => x.remove()); });
    document.getElementById('prt').onclick = () => print(); document.getElementById('clr').onclick = () => { if (confirm('이 기기에 쓴 내용을 모두 지웁니다. 되돌릴 수 없습니다.')) { S = {}; save(); show(steps[0].id); } };
  } else {
    const st = steps[i], p = steps[i - 1], n = steps[i + 1]; box.innerHTML = body(st) + `<div class="move">${p ? `<button class="btn w" data-go="${p.id}">이전 활동</button>` : '<span></span>'}${n ? `<button class="btn" data-go="${n.id}">다음 활동<span class="nx">${n.name}</span></button>` : '<button class="btn" data-go="r">내 기록 보기</button>'}</div>`; bind(box.querySelector('.step'), st);
  }
  if (location.hash.slice(1) !== id) history[keep === 2 ? 'replaceState' : 'pushState'](null, '', '#' + id); if (!keep) scrollTo(0, 0);
}
document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b && b.closest('.top,.nums,.move')) show(b.dataset.go); });
function start() {
  if (PDON && !EMB) document.body.classList.add('pdon');
  if (EMB) { document.body.classList.add('embed');
    addEventListener('keydown', e => { const f = /INPUT|TEXTAREA|SELECT/.test(e.target.tagName), c = { PageDown: 'next', PageUp: 'prev', ArrowRight: f ? '' : 'next', ArrowLeft: f ? '' : 'prev' }[e.key]; if (c) { e.preventDefault(); parent.postMessage({ hj: c }, '*'); } });
    addEventListener('message', e => { if (e.source === parent && e.data && e.data.hj === 'fill') { const el = document.querySelector('.step'); if (el) fill(el, steps.find(s => s.id === el.dataset.id)); } }); }
  const go = () => { const h = location.hash.slice(1); show(steps.some(s => s.id === h) || h === 'r' ? h : steps[0].id, 2); }; addEventListener('popstate', go); go();
  if (EMB) { /* 끼운 화면에서 아래가 더 있으면 알린다 */
    const dn = document.createElement('button'); dn.className = 'btn dn noprint'; dn.textContent = '아래로 더 있습니다'; dn.onclick = () => scrollBy({ top: innerHeight * .7, behavior: 'smooth' }); document.body.append(dn);
    const see = () => { dn.hidden = document.documentElement.scrollHeight - scrollY - innerHeight < 60; }; addEventListener('scroll', see); addEventListener('resize', see); new ResizeObserver(see).observe(document.body); see(); }
}
return { ctl, live, put, seg, btns, iv, fr, vals, S_, get, set, num, area, pick, tbl, chk, rng, parse, esc, m, fx, start, PDON, EMB, steps, answers: () => A };
})();
