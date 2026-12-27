/* 진행 화면. 한 단계를 묻기, 하기, 맞추기, 돌아보기의 차례로 한 장씩 띄운다.
   ?m=t 연수(돌아보기 있음), ?m=c 수업(없음), ?view=notes 강사 창 */
(() => {
const G = window.GUIDE, PD = window.PD, $ = id => document.getElementById(id), Q = new URLSearchParams(location.search);
const NOTES = Q.get('view') === 'notes', M = Q.get('m') === 'c' ? 'c' : 't', KEY = 'hj-run-' + M, CMD = 'hj-cmd-' + M;
const PH = ['', '묻기', '하기', '맞추기', '돌아보기'], SL = window.SL.S;
const NM = { s: '화면', w: '활동지', d: '직접 하기', a: '답 맞추기', g: '모둠 답 모으기', t: '필터 실험실', q: '종이로 하기', why: '만든 까닭', pin: '자료를 이렇게 만든 까닭', watch: '자주 나오는 답과 살필 것', open: '여는 화면', plan: '이 차시를 이렇게 짠 까닭', more: '더 볼 것', cover: '여는 화면', reason: '이 수업을 하게 된 이유', flow: '세 시간이 이어지는 과정', fit: '쓸 수 있는 시간에 맞추기' };
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* 차시와 단계와 화면을 한 줄로 편다 */
/* 연수에서는 수업 시간에 단계마다 돌아보기 2분을 더한다 */
const BACK = 2, longer = R => { let d = 0; return R.map(r => { const o = { ...r, f: r.f + d, t: r.t + d + BACK }; d += BACK; return o; }); };
const pdOf = l => l.mode === 'c' ? 3 : +l.id - 1;
const fr = x => { const k = x[0], v = x.slice(1); return { p: { s: 1, w: 2, d: 2, t: 2, q: 2, a: 3, g: 3 }[k], t: k, v }; };
function build() {
  const out = [];
  if (M === 't') out.push({ name: '시작', steps: [{ name: '시작', fr: [{ p: 1, t: 'cover' }, { p: 4, t: 'reason' }, { p: 4, t: 'flow' }] }] });
  G.L.filter(l => !l.mode || l.mode === M).forEach(l => {
    const rows = M === 't' ? longer(PD.lessons[pdOf(l)].rows) : PD.lessons[pdOf(l)].rows, full = `${l.id}차시 ${l.name}`, steps = [{ name: '여는 화면', fr: [{ p: 1, t: 'open' }].concat(M === 't' ? [{ p: 4, t: 'plan' }] : []) }];
    l.steps.forEach((s, i) => {
      const f = [...s.ask.map(x => ({ ...fr(x), p: 1 })), ...s.do.map(x => { const o = fr(x); return { ...o, p: 2 }; }), ...s.chk.map(x => ({ ...fr(x), p: 3 }))];
      if (M === 't' && s.why.length) { f.push({ p: 4, t: 'why' }); s.pins.forEach((_, k) => f.push({ p: 4, t: 'pin', v: k })); if (s.watch.length || s.carry) f.push({ p: 4, t: 'watch' }); }
      steps.push({ name: rows[i].act, r: rows[i], s, fr: f });
    });
    if (l.more) steps.push({ name: '더 하기 (선택)', more: l.more, fr: [...l.more.ask.map(fr), { p: M === 't' ? 4 : 1, t: 'more' }] });
    out.push({ name: full, l, rows, steps });
  });
  if (M === 't') out.push({ name: '마무리', steps: [{ name: '마무리', fr: [{ p: 4, t: 'fit' }, { p: 4, t: 's', v: 'z1' }] }] });
  return out;
}
const T = build();
let L = 0, i = 0, f = 0, k = 0, left = 0, end = 0, run = false, wn = null;
const les = () => T[L], step = () => les().steps[i], cur = () => step().fr[f], secs = s => s.r ? (s.r.t - s.r.f) * 60 : 0;
const subs = () => 1;   // 번호 설명은 한 화면에서 모두 본다. 번호를 누르면 그 줄이 진해진다
const nm = x => x.t === 's' ? SL[x.v][0] : NM[x.t];
const mm = s => (s < 0 ? '+' : '') + Math.floor(Math.abs(s) / 60) + ':' + String(Math.abs(s) % 60).padStart(2, '0');
const now = () => run ? Math.round((end - Date.now()) / 1000) : left;

/* 자리 옮기기 */
function go(a, b, c, d) {
  const was = `${L}.${i}`; L = Math.max(0, Math.min(a, T.length - 1)); i = Math.max(0, Math.min(b || 0, les().steps.length - 1)); f = Math.max(0, Math.min(c || 0, step().fr.length - 1)); k = d || 0;
  if (was !== `${L}.${i}` || !init) { left = secs(step()); if (run && left) end = Date.now() + left * 1000; else run = false; }
  init = true; paint(); share();
}
let init = false;
const at = n => { let a = L, b = i, c = f + n; if (c >= T[a].steps[b].fr.length) { c = 0; b++; if (b >= T[a].steps.length) { b = 0; a++; if (a >= T.length) return null; } } else if (c < 0) { b--; if (b < 0) { a--; if (a < 0) return null; b = T[a].steps.length - 1; } c = T[a].steps[b].fr.length - 1; } return [a, b, c]; };
const next = () => { if (k < subs(cur()) - 1) { k++; paint(); share(); return; } const n = at(1); if (n) go(...n); };
const prev = () => { if (k > 0 && subs(cur()) > 1) { k--; paint(); share(); return; } const n = at(-1); if (n) go(...n); };
const play = () => { if (!secs(step())) return; if (run) { left = now(); run = false; } else { end = Date.now() + left * 1000; run = true; } tick(); share(); };
const plus = () => { if (run) end += 60000; else left += 60; tick(); share(); };

/* 화면 그리기 */
const img = (src, alt, sz) => `<img src="${src}" alt="${esc(alt)}"${sz ? ` width="${sz[0]}" height="${sz[1]}"` : ''}>`;
const slide = n => `<div class="sl" role="group" aria-label="${esc(SL[n][0])}"><div class="in sl-${n}">${SL[n][1]()}</div></div>`;

const links = a => a && a.length ? `<ul class="lks">${a.map(x => `<li><a href="${x[1]}" target="_blank" rel="noopener">${esc(x[0])}</a></li>`).join('')}</ul>` : '';
const pics = a => `<div class="pics n${Math.min(a.length, 3)}">${a.slice(0, 3).map(p => `<figure>${img(`img/m/${p[0]}.webp`, p[1], G.size[p[0]])}<figcaption>${esc(p[1])}</figcaption></figure>`).join('')}</div>`;
const task = (x, body) => { const r = step().r; return `<div class="task"><div class="ask"><p class="lab">${r ? (/^(문항|원고|걷)/.test(r.sheet) ? '' : '활동지 ') + esc(r.sheet) : '선택 활동'}</p>${r ? `<p class="q">${esc(r.ask)}</p>` : ''}${r && x.p === 2 && x.t !== 'a' ? '<button class="big" data-play></button>' : ''}${x.t === 'a' ? '<button class="btn w" data-hide aria-pressed="false">답 가리기</button>' : ''}${x.t === 'w' || x.t === 'a' ? '<p class="zm">활동지를 누르면 크게 보입니다.</p>' : ''}</div><div class="body">${body}</div></div>`; };
const sheet = (id, ans) => `<div class="paper">${img(`img/w/${id}.webp`, `활동지 문항 ${id}`, G.sheet[id])}${ans ? `<img class="over" src="img/a/${id}.webp" alt="답을 채운 활동지 문항 ${id}">` : ''}</div>`;
const V = {
  s: x => `<div class="slide">${slide(x.v)}</div>`,
  w: x => task(x, sheet(x.v)), a: x => task(x, sheet(x.v, 1)),
  d: x => `<iframe title="직접 하기" src="class.html?embed=1&pd=1#${x.v}"></iframe>`,
  t: x => `<iframe title="필터 실험실" src="tool.html?embed=1${x.v === '1' ? '&stage=1' : ''}"></iframe>`,
  q: () => `<div class="test"><p class="lab">${esc(step().r.act)}</p><h1>${esc(step().r.ask)}</h1><p>${esc(step().s.note)}</p><button class="big" data-play></button></div>`,
  why: () => { const s = step().s, sl = s.ask.find(x => x[0] === 's'), first = s.do.find(x => x[0] === 'w'); return `<div class="look two2"><div><h2>왜 이 활동을 넣었나</h2>${s.why.map(p => `<p>${esc(p)}</p>`).join('')}${links(s.links)}</div>${s.photos.length ? pics(s.photos) : `<div class="pics n1"><figure>${sl ? slide(sl.slice(1)) : first ? sheet(first.slice(1)) : ''}<figcaption>${sl ? '이 단계의 진행 화면' : '이 단계의 자료'}</figcaption></figure></div>`}</div>`; },
  pin: x => { const [id, P] = step().s.pins[x.v]; return `<div class="look pinned"><div class="paper">${img(`img/w/${id}.webp`, `활동지 문항 ${id}`, G.sheet[id])}${P.map((p, j) => `<button class="pin" data-pin="${j}" aria-label="${j + 1}번 설명" style="left:${p[0]}%;top:${p[1]}%"${j === k - 1 ? ' aria-current="true"' : ''}>${j + 1}</button>`).join('')}</div><div><h2>자료를 이렇게 만든 까닭</h2><ol class="pl">${P.map((p, j) => `<li data-pin="${j}"${j === k - 1 ? ' aria-current="true"' : ''}><b>${j + 1}</b><span>${esc(p[2])}</span></li>`).join('')}</ol></div></div>`; },
  watch: () => { const s = step().s; return `<div class="look one"><h2>${s.watch.length ? '자주 나오는 답과 살필 것' : '다음으로 이어지는 곳'}</h2>${s.watch.length ? `<dl class="wt">${s.watch.map(w => `<div><dt>${esc(w[0])}</dt><dd>${esc(w[1])}</dd></div>`).join('')}</dl>` : ''}${s.carry ? `<p class="carry">${s.watch.length ? '<b>이어지는 곳</b>' : ''}${esc(s.carry)}</p>` : ''}</div>`; },
  more: () => { const m = step().more; return `<div class="look two2"><div><h2>더 볼 것</h2>${m.text.map(p => `<p>${esc(p)}</p>`).join('')}${links(m.links)}</div>${pics(m.photos)}</div>`; },
  open: () => { const l = les().l, R = les().rows; return `<div class="opn" style="--bg:url('img/bg_${l.id}.jpg')"><div><p class="k">${les().name}</p><h1>${esc(l.q)}</h1></div><ol>${R.map((r, j) => `<li style="flex-grow:${r.t - r.f}"><button data-step="${j + 1}"><span>${r.t - r.f}분</span>${esc(r.act)}</button></li>`).join('')}</ol></div>`; },
  plan: () => { const l = les().l; return `<div class="look one"><h2>이 차시를 이렇게 짠 까닭</h2><p class="ld">${esc(l.why)}</p><dl class="wt"><div><dt>꼭 할 활동</dt><dd>${esc(l.must)}</dd></div><div><dt>시간이 모자라면</dt><dd>${esc(l.short)}</dd></div><div><dt>학생이 만든 것</dt><dd>${esc(l.give)}. ${esc(l.to)} 씁니다.</dd></div></dl></div>`; },
  cover: () => `<div class="opn cov" style="--bg:url('img/hero.jpg')"><div><h1>흠집탐정단</h1><p>필터 반응에서 부품 검사 규칙까지, 인공지능 수학 세 시간</p></div></div>`,
  reason: () => `<div class="look two2"><div><h2>왜 흠집을 찾게 하나</h2><p>사람은 부품 사진에서 흠집을 금방 찾습니다. 그런데 어떻게 찾았는지 말로 설명하기는 쉽지 않습니다. 그 말을 이웃한 칸의 차이와 기준값이라는 수학으로 세 시간 동안 바꾸어 갑니다.</p><p>필터 하나로는 다 찾지 못합니다. V는 찍힌 흠집을 놓치고, E는 긁힌 흠집과 둥근 자국을 가르지 못합니다. 놓친 스팟이 그대로 다음 시간의 문제가 됩니다.</p><p>3차시에는 배운 방법으로 새 스팟을 혼자 검사합니다.</p></div>${pics([['ga', '정상 부품'], ['na', '흠집이 있는 부품']])}</div>`,
  flow: () => `<div class="look one"><h2>세 시간이 이어지는 과정</h2><p class="ld">앞 시간에 풀지 못한 물음으로 다음 시간을 엽니다. 1차시 「그래서 얼마면 흠집일까」, 2차시 「모양이 조금이라도 다르면 가를 수 있을까」를 끝에 남깁니다.</p><ol class="flow f3">${G.three.map(x => `<li><small>${x[0]}</small><b>${esc(x[1])}</b><span>${esc(x[2])}</span><em>${esc(x[3])}</em></li>`).join('')}</ol></div>`,
  fit: () => `<div class="look one"><h2>쓸 수 있는 시간에 맞추기</h2><table><thead><tr><th>시간</th><th>할 활동</th><th>준비할 것</th></tr></thead><tbody>${G.fit.map(r => `<tr><th>${r[0]}</th><td class="l">${r[1]}</td><td class="l">${r[2]}</td></tr>`).join('')}</tbody></table></div>`
};

/* 강사 안내. 강사 창과 옆 칸이 함께 쓴다 */
function guide() {
  const s = step(), r = s.r, x = cur(), d = s.s, SY = G.says, hs = SY[x.t === 's' ? x.v : x.t === 'open' ? 'open' + les().l.id : x.t] || '', li = (p, h, b) => b ? `<section class="${p === x.p ? 'on' : ''}"><h3>${h}</h3>${b}</section>` : '';
  if (!r) return `<section class="on"><h3>${hs ? '할 말' : esc(nm(x))}</h3>${hs ? `<p class="say">${esc(hs)}</p>` : ''}<p>${les().l ? (s.more ? '시간이 남거나 관심 있는 반에서 고릅니다. 모두 하지 않아도 됩니다.' : `${les().name}. ${esc(les().l.q)}`) : hs ? '' : '차례로 넘기며 이야기합니다.'}</p>${les().l && !s.more ? `<p>꼭 할 활동: ${esc(les().l.must)}</p><p>${esc(les().l.short)}</p>` : ''}</section>`;
  const ans = (r.ids || []).map(id => PD.ans[id]).filter(Boolean), tip = r.hint, odd = d.watch.length ? `<p><b>이런 답이 나오면</b></p><dl class="odd">${d.watch.map(w => `<dt>${esc(w[0])}</dt><dd>${esc(w[1])}</dd>`).join('')}</dl>` : '';
  return li(1, '할 말', `<p class="say">${esc(hs || d.say)}</p><p><b>발문</b> ${esc(r.ask)}</p>${r.expect ? `<p><b>예상 반응</b> ${esc(r.expect)}</p>` : ''}`) + li(2, '막힐 때', tip || odd ? `<p>${esc(tip || '')}</p>${odd}` : '') + li(3, '답', ans.map(a => `<p>${a}</p>`).join('')) + (M === 't' ? li(4, '의도를 말할 때', d.why.filter(Boolean).map(p => `<p>${esc(p)}</p>`).join('') + (d.carry ? `<p><b>이어지는 곳</b> ${esc(d.carry)}</p>` : '')) : '');
}
const thumb = x => x.t === 's' ? slide(x.v) : (x.t === 'w' || x.t === 'a' || x.t === 'pin') ? img(`img/${x.t === 'a' ? 'a' : 'w'}/${x.t === 'pin' ? step().s.pins[x.v][0] : x.v}.webp`, '') : `<span>${esc(nm(x))}</span>`;
const nextName = () => { if (k < subs(cur()) - 1) return `${k + 2}번 설명`; const n = at(1); if (!n) return ''; const s = T[n[0]].steps[n[1]]; return n[0] !== L ? T[n[0]].name : n[1] !== i ? s.name : nm(s.fr[n[2]]); };

/* 넘치지 않는 데까지 글자를 키운다. 제목 크기는 그대로다 */
function fit() { document.querySelectorAll('.sl .in').forEach(n => { const w = n.parentNode, B = w.getBoundingClientRect(); const ok = () => { if (n.scrollHeight > n.clientHeight + 1 || n.scrollWidth > n.clientWidth + 1) return false; return [...n.querySelectorAll('*')].every(e => { const b = e.getBoundingClientRect(); return !b.width || (b.left >= B.left + 6 && b.right <= B.right - 6 && b.top >= B.top + 6 && b.bottom <= B.bottom - 6); }); }; if (innerWidth <= 860 && !w.closest('.pics,.th')) { n.style.removeProperty('--z'); return; } for (let z = 1.36; z > .78; z -= .04) { n.style.setProperty('--z', z.toFixed(2)); if (ok()) break; } }); }
addEventListener('resize', fit); if (document.fonts) { document.fonts.ready.then(() => fit()); document.fonts.addEventListener('loadingdone', () => fit()); }

function paint() {
  const x = cur(), s = step(), pp = [...new Set(s.fr.map(y => y.p))].filter(Boolean).sort();
  $('act').textContent = s.name === les().name ? '흠집탐정단' : s.name; $('les').textContent = les().name;
  if (NOTES) { const n = at(1); $('stage').innerHTML = `<div class="nt"><div class="gd">${guide()}</div><div class="pv"><h3>지금 화면</h3><div class="th">${thumb(x)}</div><p>${PH[x.p]}, ${esc(nm(x))}</p><h3>다음</h3><p>${esc(nextName()) || '마지막 화면입니다.'}</p><p class="ctl"><button class="btn w" data-play2>시간 시작, 멈춤</button> <button class="btn w" data-plus>1분 더</button></p></div></div>`; }
  else { $('stage').innerHTML = V[x.t](x); if (!$('side').hidden) $('side').innerHTML = guide(); }
  fit(); document.querySelectorAll('.sl img').forEach(m => { if (!m.complete) m.onload = fit; });
  document.body.dataset.p = x.p; document.body.dataset.t = x.t;
  $('phase').innerHTML = pp.length > 1 && (s.r || s.more) ? pp.map(p => `<li${p === x.p ? ' aria-current="step"' : ''}><button data-ph="${p}">${PH[p]}</button></li>`).join('') : '';
  $('dots').innerHTML = s.fr.map((y, j) => `<button data-f="${j}" class="p${y.p}${j && s.fr[j - 1].p !== y.p ? ' br' : ''}" aria-label="${esc(PH[y.p] + ', ' + nm(y))}" title="${esc(nm(y))}"${j === f ? ' aria-current="true"' : ''}></button>`).join('') + (x.t === 'd' ? '<button class="ic" id="fill">계산 답 채우기</button>' : '');
  const n = nextName(); $('next').innerHTML = n ? `다음<span>${esc(n)}</span>` : '끝'; $('next').disabled = !n; $('prev').disabled = !at(-1);
  $('stage').scrollTop = 0; tick(); try { history.replaceState(null, '', `#${L}-${i}-${f}`); } catch (e) { /* 주소를 못 바꾸는 곳 */ }
  const nx = at(1); if (nx && !NOTES) { const y = T[nx[0]].steps[nx[1]].fr[nx[2]], u = { w: 'w', a: 'a' }[y.t]; if (u) new Image().src = `img/${u}/${y.v}.webp`; }
}
function tick() {
  const S = secs(step()), t = now(), txt = S ? mm(t) : ''; $('tm').hidden = !S; $('tm').innerHTML = `<b>${txt}</b><span>${run ? '멈추기' : '시작'}</span>`; $('tm').setAttribute('aria-label', `남은 시간 ${txt}. ${run ? '멈추기' : '시작'}`); $('tm').classList.toggle('over', t < 0);
  $('prog').style.width = S ? Math.min(100, Math.max(0, (S - t) / S * 100)) + '%' : '0';
  document.querySelectorAll('[data-play]').forEach(b => { b.innerHTML = `<b>${txt}</b><span>${run ? '눌러서 멈추기' : '눌러서 시작'}</span>`; b.classList.toggle('over', t < 0); });
}

/* 강사 창과 맞추기. 저장소와 창 사이 알림을 함께 쓴다 */
function share() { if (NOTES) return; const v = { hj: 'state', L, i, f, k, left: now(), run, end }; try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* 저장이 막힌 브라우저 */ } if (wn && !wn.closed) wn.postMessage(v, '*'); }
const CM = { next, prev, play, plus };
function take(v) { if (!v || (init && v.L === L && v.i === i && v.f === f && v.k === k && v.run === run && v.end === end && (v.run || v.left === left))) return; ({ L, i, f, k, left, run, end } = v); init = true; paint(); }
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } };
let sent = 0;
const ask = c => { const m = { hj: c, id: Date.now() + '.' + (++sent) }; if (window.opener && !window.opener.closed) { window.opener.postMessage(m, '*'); return; } try { localStorage.setItem(CMD, JSON.stringify(m)); } catch (e) { /* 저장이 막힌 브라우저 */ } };
const act = c => NOTES ? ask(c) : CM[c]();
addEventListener('message', e => { const d = e.data; if (!d || !d.hj) return; if (NOTES) { if (e.source === window.opener && d.hj === 'state') take(d); return; } const kid = document.querySelector('#stage iframe'); if (!(wn && e.source === wn) && !(kid && e.source === kid.contentWindow)) return; if (d.hj === 'hello') share(); else if (CM[d.hj]) CM[d.hj](); });
addEventListener('storage', e => { if (NOTES && e.key === KEY) take(read()); if (!NOTES && e.key === CMD && e.newValue) { const m = JSON.parse(e.newValue); if (CM[m.hj]) CM[m.hj](); } });

/* 누르기 */
const dlg = $('dlg'), openD = h => { dlg.innerHTML = `<button class="ic x" data-x>닫기</button>${h}`; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; };

const map = () => openD(`<h2>순서</h2><div class="mp">${T.map((l, a) => `<section><h3>${l.name}</h3><ol>${l.steps.map((s, b) => `<li><button data-go="${a}-${b}"${a === L && b === i ? ' aria-current="true"' : ''}>${esc(s.name)}<span>${s.r ? s.r.t - s.r.f + '분' : ''}</span></button></li>`).join('')}</ol></section>`).join('')}</div><p class="sw">지금은 ${M === 't' ? '연수' : '수업'} 진행입니다. <a href="lesson.html?m=${M === 't' ? 'c' : 't'}">${M === 't' ? '수업 진행으로 바꾸기' : '연수 진행으로 바꾸기'}</a> <a href="index.html">첫 화면</a></p>`);
const help = () => openD(`<h2>쓰는 법</h2><ul class="hp"><li>「다음」만 누르면 차례대로 갑니다. 글쇠 →, 스페이스, 발표용 리모컨도 됩니다. ← 는 앞으로 돌아갑니다.</li><li>한 단계는 묻기, 하기, 맞추기${M === 't' ? ', 돌아보기' : ''}의 차례입니다.${M === 't' ? ' 앞의 셋은 학생이 되어 해 보고, 바탕이 누렇게 바뀌는 돌아보기에서는 교사로 돌아와 만든 까닭을 봅니다.' : ''}</li><li>「강사 창」은 따로 뜹니다. 할 말, 예상 반응, 답이 거기에만 나오니 노트북 화면에 두고, 이 화면은 프로젝터로 보내세요.</li><li>화면이 하나뿐이면 「안내 보기」를 누르거나 N을 누르세요. 안내가 옆에 열리고, 참가자에게도 보입니다.</li><li>오른쪽 위 시간을 누르면 시작하고 멈춥니다. 시작해 두면 단계가 바뀔 때 새 시간으로 이어집니다.</li><li>활동지나 사진을 누르면 크게 봅니다. 문항은 종이에 먼저 풀고, 「직접 하기」 화면에서는 함께 확인합니다.</li>${M === 't' ? '<li>연수 시간은 50분 수업 시간에 단계마다 돌아보기 2분을 더한 것입니다. 모두 예시이니 형편에 맞게 줄이거나 늘립니다.</li>' : ''}<li>F는 전체 화면, M은 순서입니다.</li></ul>`);
const notes = () => { const s = $('side'); s.hidden = !s.hidden; $('nt').setAttribute('aria-pressed', !s.hidden); document.body.classList.toggle('sided', !s.hidden); if (!s.hidden) s.innerHTML = guide(); };
const full = () => { if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); };
document.addEventListener('fullscreenchange', () => { $('fs').textContent = document.fullscreenElement ? '전체 화면 끝' : '전체 화면'; });
document.addEventListener('click', e => {
  const b = e.target.closest('button,[data-pin],a'); if (!b) { if (e.target === dlg) dlg.close(); else if (!NOTES && e.target.matches('.paper img, .pics img, .sl .ph img')) { const o = e.target.closest('.paper')?.querySelector('.over:not(.off)'); openD(`<div class="zoom">${img((o || e.target).getAttribute('src'), e.target.alt)}</div>`); } return; } const d = b.dataset;
  if ('x' in d) dlg.close(); else if (d.go) { dlg.close(); const [a, c] = d.go.split('-'); go(+a, +c); } else if (d.step) go(L, +d.step); else if (d.f) go(L, i, +d.f); else if (d.ph) go(L, i, step().fr.findIndex(y => y.p === +d.ph)); else if (d.pin) { k = k === +d.pin + 1 ? 0 : +d.pin + 1; paint(); share(); } else if ('play' in d || 'play2' in d) act('play'); else if ('plus' in d) act('plus'); else if ('hide' in d) { const o = document.querySelector('.over'), h = o.classList.toggle('off'); b.textContent = h ? '답 보기' : '답 가리기'; b.setAttribute('aria-pressed', h); } else if (b.id === 'fill') { const q = document.querySelector('#stage iframe'); q.contentWindow.postMessage({ hj: 'fill' }, '*'); }
  if (['BUTTON'].includes(b.tagName) && !dlg.open && !d.play) b.blur();
});
$('next').onclick = () => act('next'); $('prev').onclick = () => act('prev'); $('tm').onclick = () => act('play'); $('map').onclick = map; $('hp').onclick = help; $('fs').onclick = full; $('nt').onclick = notes;
$('wn').onclick = () => { wn = window.open(`lesson.html?m=${M}&view=notes`, 'hj-notes-' + M, 'width=1100,height=760'); if (!wn && $('side').hidden) notes(); };
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || dlg.open) return; if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; if (e.key === ' ' && /BUTTON|A/.test(e.target.tagName)) return;
  const c = { ArrowRight: 'next', PageDown: 'next', ' ': 'next', ArrowLeft: 'prev', PageUp: 'prev' }[e.key]; if (c) { e.preventDefault(); act(c); return; }
  const w = e.code; if (NOTES) return; if (w === 'KeyF') full(); if (w === 'KeyN') notes(); if (w === 'KeyM') map();
});
document.body.classList.add(NOTES ? 'notes' : 'main', 'm' + M); if (NOTES) document.title = '강사 창, 흠집탐정단';
const h = location.hash.slice(1).split('-').map(Number);
if (NOTES) { const v = read(); if (v) take(v); else go(0, 0, 0); if (window.opener) window.opener.postMessage({ hj: 'hello' }, '*'); setInterval(() => { if (!window.opener) take(read()); }, 700); }
else { if (h.length === 1 && h[0] && T[h[0]]) go(h[0], 0, 0); else if (h.length === 3 && h.every(n => n >= 0)) go(...h); else go(0, 0, 0); }
addEventListener('hashchange', () => { const q = location.hash.slice(1).split('-').map(Number); if (!NOTES && q.every(n => n >= 0) && `${q[0]}-${q[1] || 0}-${q[2] || 0}` !== `${L}-${i}-${f}`) go(q[0], q[1], q[2]); });
setInterval(tick, 500);
})();
