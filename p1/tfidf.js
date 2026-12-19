/* PART1-A · 미니1 TF-IDF 계산 함수 모음 (의존성 없음)
 * 브라우저: window.TF · node: module.exports. 값의 원천: PART1-A 교재 v6.4, 미니1 교재 v3.4, 실습A_미니1_2시간판.xlsx ② 시트, P1A 정답 코드 칸 2 · 7 · 8 · 12.
 *
 * 모델(model) = { docs: [{ id, group, text }] 또는 tfTable, words: [...] }
 * 셈 방식(count)
 *   'char'   글자 그대로(부분 문자열) — 엑셀 ② 시트 방식. 교육부는의 교육도 센다
 *   'noun'   명사 + 정해 둔 조사만 — 정답 코드 칸 12의 명사만 세기
 *   'prefix' 낱말 앞부분을 명사 목록에 맞춤 — 정답 코드 칸 8의 설정 2
 *   'space'  띄어쓰기로 나눈 낱말 그대로 — 설정 1(단어 목록이 비면 모든 낱말을 단어로 씀)
 * 처리 결정(opt) = { stop: [...], same: {from: to}, base: '10'|'e'|'2', smooth: bool, plus1: bool }
 */
(function (root) {
  'use strict';
  var JOSA = /^(들)?(에서는|에서도|에서의|에게서|에게는|으로서|으로써|으로는|으로도|에는|에도|에의|와는|과는|와도|과도|까지|부터|처럼|보다|마저|조차|이나|이며|이고|이다|은|는|이|가|을|를|의|에|에서|에게|와|과|으로|로|도|만|나|며)?$/;

  function tokens(text) { return String(text || '').replace(/[.,·!?"'“”‘’()\[\]\u00AB\u00BB:;]/g, ' ').split(/\s+/).filter(Boolean); }
  function countChar(text, w) {
    if (!w) return 0; var n = 0, i = 0; text = String(text || '');
    while ((i = text.indexOf(w, i)) !== -1) { n++; i += w.length; }
    return n;
  }
  function countNoun(text, w) {
    return tokens(text).filter(function (t) { return t.indexOf(w) === 0 && JOSA.test(t.slice(w.length)); }).length;
  }
  function countSpace(text, w) { return tokens(text).filter(function (t) { return t === w; }).length; }
  // 설정 2: 낱말마다 앞부분이 맞는 가장 긴 명사 하나로 바꾼다
  function prefixMap(text, vocab) {
    var sorted = vocab.slice().sort(function (a, b) { return b.length - a.length; });
    return tokens(text).map(function (t) {
      for (var i = 0; i < sorted.length; i++) if (t.indexOf(sorted[i]) === 0) return sorted[i];
      return null;
    }).filter(Boolean);
  }
  function uniq(a) { var s = {}, o = []; a.forEach(function (x) { if (!s[x]) { s[x] = 1; o.push(x); } }); return o; }

  // 단어 × 문서 TF 행렬을 만든다
  function tfMatrix(model, count) {
    var docs = model.docs;
    if (model.tfTable) return { words: model.words.slice(), tf: model.tfTable.map(function (r) { return r.slice(); }) };
    var words = (model.words || []).filter(Boolean);
    if (!words.length) { words = uniq([].concat.apply([], docs.map(function (d) { return tokens(d.text); }))); count = 'space'; }
    var tf;
    if (count === 'prefix') {
      var maps = docs.map(function (d) { return prefixMap(d.text, words); });
      tf = words.map(function (w) { return maps.map(function (m) { return m.filter(function (x) { return x === w; }).length; }); });
    } else {
      var f = count === 'noun' ? countNoun : count === 'space' ? countSpace : countChar;
      tf = words.map(function (w) { return docs.map(function (d) { return f(d.text, w); }); });
    }
    return { words: words, tf: tf };
  }

  function idfValue(N, df, opt) {
    if (!df && !opt.smooth) return NaN;
    var r = opt.smooth ? (1 + N) / (1 + df) : N / df;
    var g = opt.base === 'e' ? Math.log(r) : opt.base === '2' ? Math.log(r) / Math.LN2 : Math.log(r) / Math.LN10;
    return opt.plus1 ? g + 1 : g;
  }
  function idfName(opt) {
    var lg = opt.base === 'e' ? 'ln' : opt.base === '2' ? 'log₂' : 'log₁₀';
    var inner = opt.smooth ? '(1 + N)/(1 + DF)' : 'N/DF';
    return lg + '(' + inner + ')' + (opt.plus1 ? ' + 1' : '');
  }
  function cosine(a, b) {
    var s = 0, p = 0, q = 0;
    for (var i = 0; i < a.length; i++) { s += a[i] * b[i]; p += a[i] * a[i]; q += b[i] * b[i]; }
    return p === 0 || q === 0 ? NaN : s / Math.sqrt(p * q);
  }

  /* 한 번에 계산: 행렬 → 처리 결정 → DF · IDF · TF-IDF → 묶음 합 → 코사인 */
  function analyze(model, opt) {
    opt = opt || {};
    var docs = model.docs, N = docs.length;
    var M = tfMatrix(model, opt.count || 'char');
    var words = M.words, tf = M.tf, i, j;
    // 같은 말 묶기: from 행을 to 행에 더한다
    var same = opt.same || {};
    Object.keys(same).forEach(function (from) {
      var to = same[from], a = words.indexOf(from); if (a < 0 || !to || to === from) return;
      var b = words.indexOf(to);
      if (b < 0) { words[a] = to; return; }
      for (j = 0; j < N; j++) tf[b][j] += tf[a][j];
      words.splice(a, 1); tf.splice(a, 1);
    });
    // 뺄 말
    var stop = (opt.stop || []).filter(Boolean);
    var keep = words.map(function (w) { return stop.indexOf(w) < 0; });
    words = words.filter(function (w, k) { return keep[k]; }); tf = tf.filter(function (r, k) { return keep[k]; });

    var groups = uniq(docs.map(function (d) { return d.group || ''; })).filter(Boolean);
    var rows = words.map(function (w, k) {
      var t = tf[k], df = t.filter(function (v) { return v > 0; }).length, g = idfValue(N, df, opt);
      var ti = t.map(function (v) { return isFinite(g) ? v * g : 0; });
      var gTF = {}, gTI = {};
      groups.forEach(function (G) {
        gTF[G] = 0; gTI[G] = 0;
        for (var d = 0; d < N; d++) if (docs[d].group === G) { gTF[G] += t[d]; gTI[G] += ti[d]; }
      });
      return { word: w, tf: t, df: df, idf: g, tfidf: ti, gTF: gTF, gTI: gTI };
    });
    var res = { N: N, docs: docs, words: words, rows: rows, groups: groups, opt: opt, idfName: idfName(opt), types: rows.filter(function (r) { return r.df > 0; }).length };
    if (groups.length >= 2) {
      var A = groups[0], B = groups[1];
      res.cosTF = cosine(rows.map(function (r) { return r.gTF[A]; }), rows.map(function (r) { return r.gTF[B]; }));
      res.cosTI = cosine(rows.map(function (r) { return r.gTI[A]; }), rows.map(function (r) { return r.gTI[B]; }));
    }
    return res;
  }

  // 순위: 값이 같으면 단어 목록의 뒤쪽이 먼저(엑셀 ② 시트가 값 + ROW()/10⁶ 의 LARGE 로 매기는 규칙과 같음)
  function rank(res, getter, n) {
    return res.rows.map(function (r, k) { return { word: r.word, v: getter(r), k: k }; })
      .filter(function (x) { return x.v > 0; })
      .sort(function (a, b) { return Math.abs(b.v - a.v) > 1e-12 ? b.v - a.v : b.k - a.k; })
      .slice(0, n || 5);
  }
  function topDoc(res, d, n) { return rank(res, function (r) { return r.tfidf[d]; }, n); }
  function topGroup(res, G, kind, n) { return rank(res, function (r) { return kind === 'tf' ? r.gTF[G] : r.gTI[G]; }, n); }

  // N = 2 함정: 묶음마다 글을 이어 붙여 문서 두 개로 만든다
  function concatModel(model) {
    var groups = uniq(model.docs.map(function (d) { return d.group; }));
    return { words: model.words, docs: groups.map(function (G) {
      return { id: G + ' 이어 붙임', group: G, text: model.docs.filter(function (d) { return d.group === G; }).map(function (d) { return d.text; }).join(' ') };
    }) };
  }
  // 한 묶음의 글을 k번 이어 써서 모든 TF 를 k배로 만든다(묶음 길이 k배)
  function scaleGroup(model, G, k) {
    return { words: model.words, tfTable: model.tfTable, docs: model.docs.map(function (d) {
      if (d.group !== G) return d;
      var t = []; for (var i = 0; i < k; i++) t.push(d.text);
      return { id: d.id, group: d.group, text: t.join(' ') };
    }) };
  }
  // 문서 하나만 k배로 길게(묶음 안의 아주 긴 글)
  function scaleDoc(model, id, k) {
    return { words: model.words, docs: model.docs.map(function (d) {
      if (d.id !== id) return d;
      var t = []; for (var i = 0; i < k; i++) t.push(d.text);
      return { id: d.id, group: d.group, text: t.join(' ') };
    }) };
  }
  // 묶음 벡터를 문서마다 길이 1로 맞춘 뒤 더한 것(긴 글이 방향을 끄는 것을 막는 법)
  function normalizedBundleCos(res) {
    if (res.groups.length < 2) return NaN;
    var N = res.N, len = [];
    for (var d = 0; d < N; d++) { var s = 0; res.rows.forEach(function (r) { s += r.tfidf[d] * r.tfidf[d]; }); len.push(Math.sqrt(s) || 1); }
    var vec = function (G) { return res.rows.map(function (r) { var s = 0; for (var d = 0; d < N; d++) if (res.docs[d].group === G) s += r.tfidf[d] / len[d]; return s; }); };
    return cosine(vec(res.groups[0]), vec(res.groups[1]));
  }

  var TF = {
    JOSA: JOSA, tokens: tokens, countChar: countChar, countNoun: countNoun, countSpace: countSpace, prefixMap: prefixMap,
    tfMatrix: tfMatrix, idfValue: idfValue, idfName: idfName, cosine: cosine, analyze: analyze,
    rank: rank, topDoc: topDoc, topGroup: topGroup, concatModel: concatModel, scaleGroup: scaleGroup, scaleDoc: scaleDoc,
    normalizedBundleCos: normalizedBundleCos
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = TF; else root.TF = TF;
})(this);
