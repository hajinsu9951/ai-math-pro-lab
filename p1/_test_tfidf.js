/* node _test_tfidf.js — tfidf.js 값이 PART1-A 교재 v6.4 · 미니1 v3.4 · 실습A ② 시트 · 정답 코드와 같은지 검사 */
'use strict';
var TF = require('./tfidf.js'), EX = require('./examples.js');
var pass = 0, fail = 0;
function near(name, got, want, d) {
  var g = Number(Number(got).toFixed(d)), w = Number(Number(want).toFixed(d)), ok = Math.abs(g - w) < 1e-9;
  if (ok) pass++; else fail++;
  console.log((ok ? '  ✓ ' : '  ✗ ') + name + ' = ' + Number(got).toFixed(d) + (ok ? '' : '  (교재 ' + want + ')'));
}
function yes(name, c) { if (c) pass++; else fail++; console.log((c ? '  ✓ ' : '  ✗ ') + name); }
var BASE = { count: 'char', base: '10' };
function o(extra) { var r = {}; Object.keys(BASE).forEach(function (k) { r[k] = BASE[k]; }); Object.keys(extra || {}).forEach(function (k) { r[k] = extra[k]; }); return r; }
function row(res, w) { return res.rows.filter(function (r) { return r.word === w; })[0]; }

console.log('[시범 묶음 N = 8, 실습A ② 시트]');
var m8 = EX.get('mini8'), r = TF.analyze(m8, o());
near('E45 TF 코사인', r.cosTF, 0.485, 3);
near('E46 TF-IDF 코사인', r.cosTI, 0.209, 3);
near('E45 엑셀 저장값 0.4847398040141', r.cosTF, 0.4847398040141, 10);
near('E46 엑셀 저장값 0.208938085214045', r.cosTI, 0.208938085214045, 10);
var wantDF = [7, 5, 3, 7, 6, 3, 5, 2, 3, 5, 2, 2, 3, 3, 2, 2, 4, 4, 2, 2];
yes('K12:K31 DF 20개가 엑셀과 같음', r.rows.every(function (x, i) { return x.df === wantDF[i]; }));
near('주제어 인공지능 IDF', row(r, '인공지능').idf, 0.058, 3);
var tN = TF.topGroup(r, '뉴스', 'ti', 6), tP = TF.topGroup(r, '논문', 'ti', 2);
yes('뉴스 TF-IDF 1위 도입 1.806', tN[0].word === '도입' && Math.abs(tN[0].v - 1.806) < 5e-4);
yes('논문 TF-IDF 1위 탐구 3.010', tP[0].word === '탐구' && Math.abs(tP[0].v - 3.010) < 5e-4);
yes('논문 TF-IDF 2위 분석 1.806 (TF 6 × 0.301)', tP[1].word === '분석' && Math.abs(tP[1].v - 1.806) < 5e-4 && row(r, '분석').gTF['논문'] === 6);
yes('뉴스 6위는 학습 · 연수 0.602 동점', Math.abs(tN[5].v - 0.602) < 5e-4 && Math.abs(row(r, '학습').gTI['뉴스'] - row(r, '연수').gTI['뉴스']) < 1e-12);
var fP = TF.topGroup(r, '논문', 'tf', 1), fN = TF.topGroup(r, '뉴스', 'tf', 1);
yes('TF 논문 1위 수학(7)', fP[0].word === '수학' && fP[0].v === 7);
yes('TF 뉴스 1위 인공지능(5)', fN[0].word === '인공지능' && fN[0].v === 5);

console.log('[처리 결정, PART1-A <표 9> · 미니1 결정 ① ②]');
var r1 = TF.analyze(m8, o({ stop: ['인공지능'] }));
near('결정 ① 주제어 빼기 TF 코사인', r1.cosTF, 0.429, 3);
near('결정 ① 주제어 빼기 TF-IDF 코사인', r1.cosTI, 0.206, 3);
var r2 = TF.analyze(m8, o({ base: 'e', smooth: true, plus1: true }));
near('결정 ② 평활 + 끝의 +1 ln((1+N)/(1+DF))+1', r2.cosTI, 0.365, 3);
near('밑 바꾸기 log₁₀ → ln (상수배)', TF.analyze(m8, o({ base: 'e' })).cosTI, 0.209, 3);
near('밑 바꾸기 log₁₀ → log₂', TF.analyze(m8, o({ base: '2' })).cosTI, 0.209, 3);
var rn = TF.analyze(m8, o({ count: 'noun' }));
near('명사만 세기 TF 코사인', rn.cosTF, 0.522, 3);
near('명사만 세기 TF-IDF 코사인', rn.cosTI, 0.184, 3);
var an = row(rn, '분석');
yes('명사만 세기에서 분석은 TF 2 · DF 1, 2 × 0.903 = 1.806', an.gTF['논문'] === 2 && an.df === 1 && Math.abs(an.gTI['논문'] - 1.806) < 5e-4);

console.log('[코사인 실험]');
var t2 = TF.analyze(TF.scaleGroup(m8, '뉴스', 2), o());
near('뉴스 묶음 모든 TF 두 배 → TF 코사인 그대로', t2.cosTF, r.cosTF, 10);
near('뉴스 묶음 모든 TF 두 배 → TF-IDF 코사인 그대로', t2.cosTI, r.cosTI, 10);
var cc = TF.analyze(TF.concatModel(m8), o());
yes('N = 2 함정: 문서 수 2', cc.N === 2);
yes('N = 2 함정: 양쪽 단어 11개의 IDF 0', cc.rows.filter(function (x) { return x.df === 2; }).length === 11);
near('N = 2 함정: TF-IDF 코사인 0', cc.cosTI, 0, 3);
var lng = TF.analyze(TF.scaleDoc(m8, 'D5', 5), o());
yes('한 문서(D5)만 다섯 배로 길게 하면 코사인이 바뀜 (' + lng.cosTI.toFixed(3) + ')', Math.abs(lng.cosTI - r.cosTI) > 0.01);
near('문서 길이 1로 맞춘 뒤 더하면 긴 글의 영향이 사라짐', TF.normalizedBundleCos(lng), TF.normalizedBundleCos(r), 10);

console.log('[딥페이크 D1~D4, N = 4, 활동 4 · <표 6>]');
var d4 = EX.get('d4'), q = TF.analyze(d4, o());
yes('DF 4 · 3 · 2 · 2 · 1 · 2', q.rows.map(function (x) { return x.df; }).join() === '4,3,2,2,1,2');
yes('IDF 0 · 0.125 · 0.301 · 0.301 · 0.602 · 0.301', q.rows.map(function (x) { return x.idf.toFixed(3); }).join() === '0.000,0.125,0.301,0.301,0.602,0.301');
yes('D1 1위 탐지 0.903', TF.topDoc(q, 0, 1)[0].word === '탐지' && TF.topDoc(q, 0, 1)[0].v.toFixed(3) === '0.903');
yes('D2 1위 피해 1.204', TF.topDoc(q, 1, 1)[0].word === '피해' && TF.topDoc(q, 1, 1)[0].v.toFixed(3) === '1.204');
yes('D3 1위 교육 0.903', TF.topDoc(q, 2, 1)[0].word === '교육' && TF.topDoc(q, 2, 1)[0].v.toFixed(3) === '0.903');
var t4 = TF.topDoc(q, 3, 2);
yes('D4 1위 탐지 · 교육 0.602 동점', t4[0].v.toFixed(3) === '0.602' && t4[1].v.toFixed(3) === '0.602' && [t4[0].word, t4[1].word].sort().join() === '교육,탐지');
var FORMS = [['log₁₀(N/DF)', {}, 1.204, 0.903], ['ln(N/DF)', { base: 'e' }, 2.773, 2.079], ['log₂(N/DF)', { base: '2' }, 4.000, 3.000],
  ['ln((1+N)/(1+DF))', { base: 'e', smooth: true }, 1.833, 1.532], ['ln((1+N)/(1+DF)) + 1', { base: 'e', smooth: true, plus1: true }, 3.833, 4.532]];
FORMS.forEach(function (f) {
  var z = TF.analyze(d4, o(f[1]));
  near('<표 6> ' + f[0] + ' 피해', row(z, '피해').tfidf[1], f[2], 3);
  near('<표 6> ' + f[0] + ' 규제', row(z, '규제').tfidf[1], f[3], 3);
});
near('끝의 +1이 순위를 뒤집는 문턱 (log₁₀)', (2 * 0.602059991 - 3 * 0.301029996) / (3 - 2), 0.301, 3);

console.log('[연습 초록 E1~E3, N = 3, 활동 3 · [그림 6]]');
var e3 = EX.get('e3');
var s1 = TF.analyze({ docs: e3.docs, words: [] }, o({ count: 'space' }));
yes('설정 1 단어 종류 25 (' + s1.types + ')', s1.types === 25);
yes('설정 1 E1 1위가 0.477 동점', TF.topDoc(s1, 0, 3).every(function (x) { return x.v.toFixed(3) === '0.477'; }));
yes('설정 1 딥페이크 IDF 0', row(s1, '딥페이크').idf === 0);
var s2 = TF.analyze({ docs: e3.docs, words: e3.nouns }, o({ count: 'prefix', stop: ['본', '연구', '결과'] }));
yes('설정 2 단어 종류 12 (' + s2.types + ')', s2.types === 12);
yes('설정 2 E2 규제 0.954', TF.topDoc(s2, 1, 1)[0].word === '규제' && TF.topDoc(s2, 1, 1)[0].v.toFixed(3) === '0.954');
yes('설정 2 E3 교육 0.954', TF.topDoc(s2, 2, 1)[0].word === '교육' && TF.topDoc(s2, 2, 1)[0].v.toFixed(3) === '0.954');
var s3 = TF.analyze({ docs: e3.docs, words: e3.nouns }, o({ count: 'prefix', stop: ['본', '연구', '결과'], same: { '정확도': '성능' } }));
yes('설정 3 단어 종류 11 (' + s3.types + ')', s3.types === 11);
yes('설정 3 E1 성능 0.954 1위', TF.topDoc(s3, 0, 1)[0].word === '성능' && TF.topDoc(s3, 0, 1)[0].v.toFixed(3) === '0.954');

console.log('[새 예시: 코사인이 계산되고 TF-IDF 가 TF 보다 낮게 나오는지]');
['phone', 'meal', 'heat'].forEach(function (k) {
  var z = TF.analyze(EX.get(k), o());
  yes(k + ': TF ' + z.cosTF.toFixed(3) + ' · TF-IDF ' + z.cosTI.toFixed(3) + ' · 단어마다 DF ≥ 1', isFinite(z.cosTF) && isFinite(z.cosTI) && z.cosTI < z.cosTF && z.rows.every(function (x) { return x.df >= 1; }));
});

console.log('\n결과: 통과 ' + pass + ' / ' + (pass + fail) + (fail ? '  — 실패 ' + fail : '  — 모두 통과'));
process.exit(fail ? 1 : 0);
