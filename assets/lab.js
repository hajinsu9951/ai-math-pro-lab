/* 실습 페이지 공통 도우미 (의존성 없음, site.js 다음에 읽음)
 *   Lab.fmt(x, d)  소수 d 자리, 빼기는 U+2212
 *   Lab.esc(s)     HTML 이스케이프
 *   Lab.examples(el, list, onPick, key)  예시 세트 단추
 *   Lab.plot(el, opt)  SVG 꺾은선 그래프(축 · 눈금 · 여러 줄 · 점 · 세로선)
 *   Lab.table(head, rows, cls)  표 HTML
 */
(function () {
  'use strict';
  function fmt(x, d) {
    if (d === undefined) d = 3;
    if (x === null || x === undefined || (typeof x === 'number' && isNaN(x))) return '—';
    if (!isFinite(x)) return x > 0 ? '∞' : '−∞';
    var ax = Math.abs(x);
    if (ax !== 0 && (ax >= 1e7 || ax < Math.pow(10, -d) / 2)) {
      var e = Number(x).toExponential(2).split('e'), p = Number(e[1]);
      return (e[0].replace('-', '−')) + ' × 10' + sup(p);
    }
    var s = Number(x).toFixed(d);
    if (/^-0(\.0+)?$/.test(s)) s = s.slice(1);
    return s.replace('-', '−');
  }
  function sup(n) {
    var m = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
    return String(n).split('').map(function (c) { return m[c] || c; }).join('');
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function num(v) { if (typeof v !== 'string') return Number(v); v = v.trim().replace(/[−–—]/g, '-').replace(/,/g, ''); return v === '' ? NaN : Number(v); }

  function examples(el, list, onPick, key) {
    if (typeof el === 'string') el = document.getElementById(el);
    el.innerHTML = '';
    var ul = document.createElement('ul'); ul.className = 'ex-list';
    list.forEach(function (ex) {
      var li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button';
      var cls = /새/.test(ex.tag) ? 'new' : /교재/.test(ex.tag) ? 'book' : '';
      b.innerHTML = '<span class="tg ' + cls + '">' + esc(ex.tag) + '</span>' + esc(ex.title);
      b.setAttribute('aria-pressed', ex.key === key ? 'true' : 'false');
      b.addEventListener('click', function () {
        ul.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true'); onPick(ex.key);
      });
      li.appendChild(b); ul.appendChild(li);
    });
    el.appendChild(ul);
  }

  function nice(lo, hi, n) {
    var span = hi - lo; if (!(span > 0)) { span = Math.abs(hi) || 1; lo -= span / 2; hi += span / 2; span = hi - lo; }
    var step = Math.pow(10, Math.floor(Math.log10(span / n))), err = span / n / step;
    if (err >= 7.5) step *= 10; else if (err >= 3.5) step *= 5; else if (err >= 1.5) step *= 2;
    var t = [], s = Math.ceil(lo / step - 1e-9) * step;
    for (var v = s; v <= hi + step * 1e-6; v += step) t.push(Math.abs(v) < step * 1e-9 ? 0 : v);
    return { ticks: t, step: step };
  }
  function tickLabel(v, step) {
    var d = step >= 1 ? 0 : Math.min(4, Math.ceil(-Math.log10(step) - 1e-9));
    if (Math.abs(v) >= 1e5) return fmt(v, 0);
    return fmt(v, d);
  }
  /* opt = { w, h, x:[lo,hi], y:[lo,hi], xlabel, ylabel, series:[{pts:[[x,y]], color, width, dash, dots, label, end}],
             vlines:[{x, color, label}], hlines:[{y, color, label}], title } */
  function plot(el, opt) {
    if (typeof el === 'string') el = document.getElementById(el);
    var W = opt.w || 640, H = opt.h || 340, L = 58, R = 14, T = 14, B = 46;
    var xr = opt.x, yr = opt.y;
    var all = [];
    opt.series.forEach(function (s) { s.pts.forEach(function (p) { if (isFinite(p[0]) && isFinite(p[1])) all.push(p); }); });
    if (!xr) { var xs = all.map(function (p) { return p[0]; }); xr = [Math.min.apply(null, xs), Math.max.apply(null, xs)]; }
    if (!yr) { var ys = all.map(function (p) { return p[1]; }); yr = [Math.min.apply(null, ys), Math.max.apply(null, ys)]; var pad = (yr[1] - yr[0]) * 0.06 || 1; yr = [yr[0] - pad, yr[1] + pad]; }
    var X = function (x) { return L + (x - xr[0]) / (xr[1] - xr[0]) * (W - L - R); };
    var Y = function (y) { return T + (1 - (y - yr[0]) / (yr[1] - yr[0])) * (H - T - B); };
    var clipY = function (y) { return Math.max(T - 4, Math.min(H - B + 4, y)); };
    var o = ['<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(opt.title || '그래프') + '">'];
    var xt = nice(xr[0], xr[1], W < 500 ? 4 : 6), yt = nice(yr[0], yr[1], 5);
    xt.ticks.forEach(function (v) { if (v < xr[0] - 1e-12 || v > xr[1] + 1e-12) return; o.push('<line class="gr" x1="' + X(v) + '" x2="' + X(v) + '" y1="' + T + '" y2="' + (H - B) + '"/><text x="' + X(v) + '" y="' + (H - B + 18) + '" text-anchor="middle">' + tickLabel(v, xt.step) + '</text>'); });
    yt.ticks.forEach(function (v) { if (v < yr[0] - 1e-12 || v > yr[1] + 1e-12) return; o.push('<line class="gr" x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v) + '" y2="' + Y(v) + '"/><text x="' + (L - 6) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + tickLabel(v, yt.step) + '</text>'); });
    o.push('<path class="ax" d="M' + L + ' ' + T + 'V' + (H - B) + 'H' + (W - R) + '"/>');
    if (opt.xlabel) o.push('<text x="' + (W - R) + '" y="' + (H - 8) + '" text-anchor="end">' + esc(opt.xlabel) + '</text>');
    if (opt.ylabel) o.push('<text x="' + 6 + '" y="' + (T + 2) + '" dominant-baseline="hanging">' + esc(opt.ylabel) + '</text>');
    (opt.hlines || []).forEach(function (h) { if (h.y < yr[0] || h.y > yr[1]) return; o.push('<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(h.y) + '" y2="' + Y(h.y) + '" stroke="' + (h.color || '#888') + '" stroke-dasharray="5 4" stroke-width="1.5"/>' + (h.label ? '<text x="' + (W - R - 4) + '" y="' + (Y(h.y) - 5) + '" text-anchor="end" style="fill:' + (h.color || '#555') + '">' + esc(h.label) + '</text>' : '')); });
    (opt.vlines || []).forEach(function (v) { if (v.x < xr[0] || v.x > xr[1]) return; o.push('<line x1="' + X(v.x) + '" x2="' + X(v.x) + '" y1="' + T + '" y2="' + (H - B) + '" stroke="' + (v.color || '#888') + '" stroke-dasharray="5 4" stroke-width="1.5"/>' + (v.label ? '<text x="' + (X(v.x) + 4) + '" y="' + (T + 14) + '" style="fill:' + (v.color || '#555') + '">' + esc(v.label) + '</text>' : '')); });
    opt.series.forEach(function (s) {
      var d = '', pen = false;
      s.pts.forEach(function (p) {
        if (!isFinite(p[0]) || !isFinite(p[1]) || p[0] < xr[0] - 1e-9 || p[0] > xr[1] + 1e-9) { pen = false; return; }
        d += (pen ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + clipY(Y(p[1])).toFixed(1); pen = true;
      });
      if (d) o.push('<path d="' + d + '" fill="none" stroke="' + s.color + '" stroke-width="' + (s.width || 2.4) + '"' + (s.dash ? ' stroke-dasharray="' + s.dash + '"' : '') + ' stroke-linejoin="round" stroke-linecap="round"/>');
      if (s.dots) s.pts.forEach(function (p, i) {
        if (!isFinite(p[0]) || !isFinite(p[1]) || p[0] < xr[0] || p[0] > xr[1] || p[1] < yr[0] || p[1] > yr[1]) return;
        var last = i === s.pts.length - 1;
        o.push('<circle cx="' + X(p[0]).toFixed(1) + '" cy="' + Y(p[1]).toFixed(1) + '" r="' + (last ? 5 : 3.6) + '" fill="' + (last ? s.color : '#fff') + '" stroke="' + s.color + '" stroke-width="1.8"/>');
      });
    });
    o.push('</svg>');
    var leg = opt.series.filter(function (s) { return s.label; }).map(function (s) { return '<li><i style="background:' + s.color + '"></i>' + esc(s.label) + '</li>'; }).join('');
    el.innerHTML = '<div class="plot-box">' + o.join('') + '</div>' + (leg ? '<ul class="plot-legend">' + leg + '</ul>' : '');
  }
  function table(head, rows, cls) {
    return '<div class="tbl-wrap" tabindex="0"><table class="t ' + (cls || 'small') + '"><thead><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') +
      '</tr></thead><tbody>' + rows.map(function (r) { return '<tr>' + r.map(function (c) { return typeof c === 'object' && c !== null ? '<td class="' + (c.cls || '') + '">' + c.v + '</td>' : '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  }
  var COLORS = ['#B4560F', '#1F5FA8', '#0F7B4A', '#7A3A9A', '#B42318', '#4A5468'];
  window.Lab = { fmt: fmt, esc: esc, num: num, examples: examples, plot: plot, table: table, nice: nice, COLORS: COLORS };
})();
