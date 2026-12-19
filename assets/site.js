/* 2026 인공지능 수학 전문과정 — 단계별 실습 공통 스크립트 (의존성 없음)
 * 쓰는 법(각 실습 페이지):
 *   <section class="step" data-title="DF 세기"> ... </section>  (여러 개)
 *   Site.init('p1');          // 단계 목록·진행 막대·앞뒤 단추·저장을 만든다
 *   Site.onEnter(n, fn)       // n번째(1부터) 단계에 들어올 때 fn 실행(그래프 다시 그리기 등)
 *   Site.done(n)              // n번째 단계를 '확인 끝'으로 표시(진행 막대에 반영)
 *   Site.checkNum(inp, expect, tol) → true/false (칸에 ok/bad 색)
 *   Site.fb(el, 'ok'|'bad'|'info', html)   // 되먹임 상자
 *   Site.fmt(x, d)            // 소수 d 자리 문자열(−0 없음, 빼기는 U+2212)
 *   <textarea data-save="p1-s3-q1"> → 자동 저장(브라우저 안에만)
 *   Site.tex(root)            // KaTeX 가 있으면 $…$ · \(…\) 를 조판
 */
(function () {
  'use strict';
  var KEY = 'aimath2026-';
  var part = '', steps = [], navBtns = [], enterFns = {}, state = { cur: 1, done: {} };

  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY + part) || '{}'); if (s && typeof s === 'object') state = Object.assign(state, s); } catch (e) {}
  }
  function save() { try { localStorage.setItem(KEY + part, JSON.stringify(state)); } catch (e) {} }

  function fmt(x, d) {
    if (d === undefined) d = 3;
    if (!isFinite(x)) return x > 0 ? '∞' : (x < 0 ? '−∞' : '—');
    var s = Number(x).toFixed(d);
    if (/^-0(\.0+)?$/.test(s)) s = s.slice(1);
    return s.replace('-', '−');
  }
  function parseNum(v) {
    if (typeof v !== 'string') return Number(v);
    v = v.trim().replace(/[−–—]/g, '-').replace(/,/g, '');
    if (v === '') return NaN;
    return Number(v);
  }
  function checkNum(inp, expect, tol) {
    if (tol === undefined) tol = 0.0015;
    var v = parseNum(inp.value);
    var ok = isFinite(v) && Math.abs(v - expect) <= tol;
    inp.classList.toggle('ok', ok); inp.classList.toggle('bad', !ok && inp.value.trim() !== '');
    inp.setAttribute('aria-invalid', ok ? 'false' : 'true');
    return ok;
  }
  function fb(el, kind, html) {
    if (typeof el === 'string') el = document.getElementById(el);
    if (!el) return;
    el.className = 'fb ' + kind; el.innerHTML = html;
    el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite');
  }
  function progress() {
    var n = steps.length, d = 0;
    for (var i = 1; i <= n; i++) if (state.done[i]) d++;
    var bar = document.querySelector('.top .bar i'); if (bar) bar.style.width = (n ? 100 * d / n : 0) + '%';
    var pct = document.querySelector('.top .pct'); if (pct) pct.textContent = d + ' / ' + n + ' 단계';
    navBtns.forEach(function (b, i) { b.classList.toggle('done', !!state.done[i + 1]); });
  }
  function go(n, focus) {
    n = Math.max(1, Math.min(steps.length, n));
    state.cur = n; save();
    steps.forEach(function (s, i) { s.classList.toggle('on', i + 1 === n); s.hidden = (i + 1 !== n); });
    navBtns.forEach(function (b, i) { if (i + 1 === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    if (history.replaceState) history.replaceState(null, '', '#s' + n);
    if (enterFns[n]) enterFns[n].forEach(function (f) { try { f(); } catch (e) { console.error(e); } });
    if (focus) { var h = steps[n - 1].querySelector('h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus(); } window.scrollTo(0, 0); }
  }
  function buildNav() {
    var nav = document.querySelector('.steps-nav ol'); if (!nav) return;
    steps.forEach(function (s, i) {
      var li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button';
      b.innerHTML = '<span class="no">' + (i + 1) + '</span><span class="ttl">' + (s.getAttribute('data-title') || ('단계 ' + (i + 1))) + '</span>';
      b.setAttribute('aria-label', (i + 1) + '단계 ' + (s.getAttribute('data-title') || ''));
      b.addEventListener('click', function () { go(i + 1, true); });
      li.appendChild(b); nav.appendChild(li); navBtns.push(b);
    });
  }
  function buildPagers() {
    steps.forEach(function (s, i) {
      var p = document.createElement('div'); p.className = 'pager';
      var a = document.createElement('button'); a.type = 'button'; a.className = 'btn ghost'; a.textContent = '← 앞 단계';
      a.disabled = i === 0; a.addEventListener('click', function () { go(i, true); });
      var b = document.createElement('button'); b.type = 'button'; b.className = 'btn';
      b.textContent = i === steps.length - 1 ? '처음 화면으로' : '다음 단계 →';
      b.addEventListener('click', function () { if (i === steps.length - 1) location.href = '../index.html'; else go(i + 2, true); });
      p.appendChild(a); p.appendChild(b); s.appendChild(p);
    });
  }
  function autosave() {
    document.querySelectorAll('[data-save]').forEach(function (el) {
      var k = KEY + 'txt-' + el.getAttribute('data-save');
      try { var v = localStorage.getItem(k); if (v !== null) el.value = v; } catch (e) {}
      var note = document.createElement('div'); note.className = 'saved'; note.textContent = '쓴 내용은 이 브라우저에만 저장됩니다.';
      el.insertAdjacentElement('afterend', note);
      el.addEventListener('input', function () { try { localStorage.setItem(k, el.value); } catch (e) {} });
    });
  }
  function tex(root) {
    if (window.renderMathInElement) {
      window.renderMathInElement(root || document.body, {
        delimiters: [{ left: '$$', right: '$$', display: true }, { left: '\\(', right: '\\)', display: false }, { left: '$', right: '$', display: false }],
        throwOnError: false,
        output: 'mathml'   // KaTeX CSS·글꼴 없이 브라우저가 MathML 로 그린다(오프라인)
      });
    }
  }
  function init(p) {
    part = p; load();
    steps = Array.prototype.slice.call(document.querySelectorAll('section.step'));
    buildNav(); buildPagers(); autosave(); progress(); tex();
    var m = /^#s(\d+)$/.exec(location.hash || '');
    go(m ? Number(m[1]) : (state.cur || 1), false);
    var reset = document.getElementById('reset-progress');
    if (reset) reset.addEventListener('click', function () {
      if (!confirm('이 실습의 진행 표시와 쓴 내용을 지울까요?')) return;
      try {
        Object.keys(localStorage).forEach(function (k) { if (k.indexOf(KEY + part) === 0 || k.indexOf(KEY + 'txt-' + part) === 0) localStorage.removeItem(k); });
      } catch (e) {}
      location.hash = ''; location.reload();
    });
  }
  window.Site = {
    init: init, go: go, fmt: fmt, parseNum: parseNum, checkNum: checkNum, fb: fb, tex: tex,
    done: function (n) { state.done[n] = true; save(); progress(); },
    isDone: function (n) { return !!state.done[n]; },
    onEnter: function (n, f) { (enterFns[n] = enterFns[n] || []).push(f); }
  };
})();
