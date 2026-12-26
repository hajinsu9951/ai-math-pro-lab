/* 단어 세기, TF-IDF, 코사인. 브라우저와 node에서 함께 쓴다 */
(function (root) {
  const LOG2 = Math.log(2);
  const C = {
    count(text, word) {
      word = String(word || '').trim();
      if (!word) return 0;
      let n = 0, i = 0;
      while ((i = text.indexOf(word, i)) >= 0) { n++; i += word.length; }
      return n;
    },
    /* docs: [{g:0|1, text}], words: [..] -> 단어마다 글별 횟수, 묶음별 TF, DF */
    table(docs, words) {
      return words.map(w => {
        const c = docs.map(d => C.count(d.text, w));
        const tf = [0, 1].map(g => docs.reduce((s, d, i) => s + (d.g === g ? c[i] : 0), 0));
        return { w, c, tf, df: c.filter(x => x > 0).length };
      });
    },
    idf(N, df, kind) {
      if (kind === 'ratio') return df ? N / df : 0;
      if (kind === 'smooth') return Math.log((1 + N) / (1 + df));
      if (kind === 'smooth1') return Math.log((1 + N) / (1 + df)) + 1;
      if (!df) return 0;
      if (kind === 'ln') return Math.log(N / df);
      if (kind === 'log2') return Math.log(N / df) / LOG2;
      if (kind === 'log1') return Math.log10(N / df) + 1;
      return Math.log10(N / df);
    },
    dot: (a, b) => a.reduce((s, x, i) => s + x * b[i], 0),
    len: a => Math.sqrt(a.reduce((s, x) => s + x * x, 0)),
    cos(a, b) { const d = C.len(a) * C.len(b); return d ? C.dot(a, b) / d : null; },
    deg: c => Math.acos(Math.min(1, Math.max(-1, c))) * 180 / Math.PI,
    /* 두 묶음의 횟수 코사인과 TF-IDF 코사인 */
    both(rows, N, kind) {
      const a = rows.map(r => r.tf[0]), b = rows.map(r => r.tf[1]);
      const k = rows.map(r => C.idf(N, r.df, kind));
      return { tf: C.cos(a, b), tfidf: C.cos(a.map((x, i) => x * k[i]), b.map((x, i) => x * k[i])) };
    },
    fix(x, n) { if (x === null || !isFinite(x)) return '구할 수 없음'; const s = Number(x.toFixed(n === undefined ? 3 : n)); return String(Object.is(s, -0) ? 0 : s); }
  };
  if (typeof module !== 'undefined') module.exports = C; else root.Calc = C;
})(this);
