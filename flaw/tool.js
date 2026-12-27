/* 필터 실험실. 밝기, 필터, 기준값을 바꾸며 값과 판정을 본다 */
(() => {
const { P, F, conv, sum, step, relu, m, tone, graph, nline } = HJ, $ = i => document.getElementById(i), Q = new URLSearchParams(location.search);
const num = v => { v = String(v).replace(/[−–]/g, '-').replace(/\s/g, ''); return v === '' || v === '-' || isNaN(v) ? null : Math.max(-9999, Math.min(9999, +v)); };
const PS = [['세로 경계', 'ver'], ['가로 경계', 'hor'], ['평탄', 'flat'], ['찍힘', 'dot'], ['＼ 방향의 금', 'crack'], ['표면 무늬', 'D']];
const FS = [['수직 V', 'V'], ['수평 H', 'H'], ['엣지 E', 'E'], ['샤픈 S', 'S'], ['세로선', 'sero'], ['가로선', 'garo'], ['대각선 ＼', 'diag'], ['원본 그대로', 'id']];
const SETS = [['2차시 A, B, C, D', [['A', 'A', 1], ['B', 'B', 0], ['C', 'C', 1], ['D', 'D', 0]]], ['2차시 ② P, Q, R, S', [['P', 'P2', 1], ['Q', 'Q2', 0], ['R', 'R2', 1], ['S', 'S2', 0]]]];
const ONE = Q.get('stage') === '1'; if (ONE) document.body.classList.add('one');   // 1차시: 필터 값까지만
let p = P.ver.slice(), f = F.V.slice();
const opt = l => '<option value="">직접 넣기</option>' + l.map(([n, k]) => `<option value="${k}">${n}</option>`).join('');
$('ps').innerHTML = opt(PS); $('fs').innerHTML = opt(FS); $('ps').value = 'ver'; $('fs').value = 'V'; $('set').innerHTML = SETS.map((s, i) => `<option value="${i}">${s[0]}</option>`).join('');
const cells = (id, a, l) => { $(id).innerHTML = `<figure class="g3 f in"><div style="grid-template-columns:repeat(3,1fr)">${a.map((v, i) => `<span><input class="n" autocomplete="off" data-i="${i}" value="${m(v)}" aria-label="${l} ${Math.floor(i / 3) + 1}행 ${i % 3 + 1}열"></span>`).join('')}</div></figure>`; };
const shade = () => $('pg').querySelectorAll('input').forEach((x, i) => { x.style = tone(Math.max(0, p[i] || 0), 105); });
function draw() {
  const ok = [...p, ...f].every(v => v !== null), T = num($('t').value), z = ok ? conv(p, f) : null, a = $('ab').checked, w = a && ok ? Math.abs(z) : z; shade();
  if (!ok || T === null) { $('res').innerHTML = '<p>빈칸에 수를 넣어 주세요.</p>'; $('gr').innerHTML = $('all').innerHTML = ''; return; }
  const s = sum(f), e = p.map((v, i) => [v, f[i]]).filter(x => x[1]).map(([v, k]) => `${m(v)} × ${k < 0 ? `(${m(k)})` : k}`).join(' + ');
  $('res').innerHTML = `<h3>필터 값</h3><span class="val">z = ${m(z)}</span><p class="sm">${e || '모두 0'}</p><p>가중치의 합 ${m(s)}. ${s === 0 ? '밝기가 모두 같은 곳에서는 늘 0이 나옵니다.' : '밝기가 모두 같은 곳에서도 0이 아닌 값이 나옵니다.'}</p>${ONE ? '' : `<p>${a ? `|z| = ${m(w)}, ` : ''}step ${step(w, T)}, ReLU ${m(relu(w, T))}. <b>${step(w, T) ? '재검' : '통과'}</b></p>`}`;
  if (ONE) return;
  const lo = Math.min(-40, w, T), hi = Math.max(120, w, T), sp = hi - lo, dx = [20, 40, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000].find(d => sp / d <= 9) || 1e5, o = { x0: Math.floor(lo / dx) * dx, x1: Math.ceil(hi / dx + .3) * dx, dx, pts: [['', w]] }, top = Math.max(o.x1 - T, 20), yd = [20, 40, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000].find(d => top / d <= 6) || 1e5;
  $('gr').innerHTML = `<figure>${graph('step', T, o)}<figcaption>y = step(z)</figcaption></figure><figure>${graph('relu', T, { ...o, ym: top, yt: Array.from({ length: 7 }, (_, i) => (i + 1) * yd).filter(y => y < top * .95) })}<figcaption>y = ReLU(z − ${m(T)})</figcaption></figure>`;
  const S = SETS[+$('set').value][1].map(([n, k, b]) => { const v = conv(P[k], f); return [n, a ? Math.abs(v) : v, b, v]; }), M = Math.max(...S.filter(x => !x[2]).map(x => x[1])), mm = Math.min(...S.filter(x => x[2]).map(x => x[1])), v = S.map(x => x[1]).concat(0), A = Math.min(...v), B = Math.max(...v, A + 10), d = [5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000].find(x => (B - A) / x <= 10) || 1e6, a0 = Math.floor(A / d - .3) * d, b0 = Math.ceil(B / d + .3) * d;
  $('all').innerHTML = nline(S, { a: a0, b: b0, d, ...(T <= b0 ? { T } : {}) }) + `<div class="tw"><table><thead><tr><th>스팟</th><th>실제</th><th>z</th><th>판정</th><th>결과</th></tr></thead><tbody>${S.map(x => { const r = step(x[1], T); return `<tr><th scope="row">${x[0]}</th><td>${x[2] ? '흠집' : '정상'}</td><td>${m(x[3])}</td><td>${r ? '재검' : '통과'}</td><td>${r === x[2] ? '○' : r ? '거짓 경보' : '놓침'}</td></tr>`; }).join('')}</tbody></table></div><p>${M < mm ? `이 필터 하나로 네 스팟을 모두 바르게 가르는 기준값은 ${m(M)} &lt; T ≤ ${m(mm)}입니다.` : '이 필터 하나로는 어떤 기준값을 써도 네 스팟을 모두 바르게 가를 수 없습니다.'}</p>`;
}
$('ps').onchange = e => { if (e.target.value) { p = P[e.target.value].slice(); cells('pg', p, '밝기'); draw(); } }; $('fs').onchange = e => { if (e.target.value) { f = F[e.target.value].slice(); cells('fg', f, '필터'); draw(); } };
$('pg').oninput = e => { p[+e.target.dataset.i] = num(e.target.value); $('ps').value = ''; draw(); }; $('fg').oninput = e => { f[+e.target.dataset.i] = num(e.target.value); $('fs').value = ''; draw(); };
$('neg').onclick = () => { f = f.map(v => v === null ? null : -v || 0); $('fs').value = ''; cells('fg', f, '필터'); draw(); }; $('tr').onclick = () => { f = f.map((_, i) => f[(i % 3) * 3 + Math.floor(i / 3)]); $('fs').value = ''; cells('fg', f, '필터'); draw(); };
$('t').oninput = $('ab').onchange = $('set').onchange = draw; cells('pg', p, '밝기'); cells('fg', f, '필터'); draw();
if (Q.get('embed') === '1') { document.body.classList.add('embed'); addEventListener('keydown', e => { const t = /INPUT|SELECT/.test(e.target.tagName), c = { PageDown: 'next', PageUp: 'prev', ArrowRight: t ? '' : 'next', ArrowLeft: t ? '' : 'prev' }[e.key]; if (c) { e.preventDefault(); parent.postMessage({ hj: c }, '*'); } }); }
})();
