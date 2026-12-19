/* node _test_calc.js — calc.js 값이 원고 Part 3 v8 · 실습B 엑셀과 같은지 검사 */
'use strict';
var P = require('./calc.js');
var pass = 0, fail = 0;
function near(name, got, want, d) {
  // 원고에 적힌 자릿수 d 로 반올림해 같으면 통과
  var g = Number(got.toFixed(d)), w = Number(want.toFixed(d));
  var ok = Math.abs(g - w) < 1e-9;
  if (ok) pass++; else fail++;
  console.log((ok ? '  ✓ ' : '  ✗ ') + name + ' = ' + got.toFixed(d) + (ok ? '' : '  (원고 ' + want + ')'));
}
function yes(name, cond) { if (cond) pass++; else fail++; console.log((cond ? '  ✓ ' : '  ✗ ') + name); }

console.log('[1칸 y = ax, 시트 ①]');
near("L′(0)", P.dL1(0), -22.567, 3);
near('L(0)', P.L1(0), 132.84, 2);
var r1 = P.gd1(0, 0.05, 30);
near('a₁', r1[1].a, 1.128, 3);
near('L(a₁)', r1[1].L, 111.41, 2);
near("L′(a₁) 시트 정확값", r1[1].g, -15.421, 3);
near('a₂', r1[2].a, 1.899, 3);
near('30번 뒤 손실', r1[30].L, 92.63, 2);
near('L″', P.d2L1(), 6.333, 3);
near('벽 2/L″', 2 / P.d2L1(), 0.316, 3);
var b1 = P.best1();
near('Σxy', b1.sxy, 67.7, 1); near('Σx²', b1.sxx, 19, 0); near('a* = Σxy/Σx²', b1.a, 3.563, 3); near('최소 손실', b1.L, 92.63, 2);
var g0 = P.dL1(0), Ld2 = P.d2L1();
near('접선이 예상한 감소 k·L′²', 0.05 * g0 * g0, 25.46, 2);
near('실제 감소', P.L1(0) - r1[1].L, 21.43, 2);
near('휨 보정 (k²/2)L″L′²', 0.05 * 0.05 / 2 * Ld2 * g0 * g0, 4.03, 2);

console.log('[원정대 카드]');
var cp = P.cardPath(0.05, 0.4);
near('출발 카드 기울기', cp[0].g, -22.567, 3);
near('둘째 카드 위치', cp[1].a, 1.128, 3);
near('둘째 카드 기울기(카드 값으로)', cp[1].g, -15.423, 3);
near('셋째 카드 위치', cp[2].a, 1.899, 3);
yes('11걸음(카드 12장)에 멈춤: ' + (cp.length - 1) + '걸음', cp.length - 1 === 11);
near('도착 위치', cp[cp.length - 1].a, 3.509, 3);
yes('도착 기울기 |L′| < 0.4: ' + cp[cp.length - 1].g, Math.abs(cp[cp.length - 1].g) < 0.4 && Math.abs(cp[cp.length - 2].g) >= 0.4);
near('함정 카드', P.cardTrap(0.05), -1.128, 3);
near('멈춤 거리 0.4/L″', 0.4 / Ld2, 0.063, 3);
console.log('    카드 길: ' + cp.map(function (c) { return c.a.toFixed(3) + '(' + c.g.toFixed(3) + ')'; }).join(' → '));

console.log('[예시 3-2 1칸 갱신표]');
var ga = P.gd1(0, 0.05, 3, -1), gn = P.gd1(0, 0.35, 3, 1);
near('가 a₁', ga[1].a, -1.128, 3); near('가 a₂', ga[2].a, -2.614, 3); near('가 a₃', ga[3].a, -4.570, 3);
near('가 L₁', ga[1].L, 162.3, 1); near('가 L₂', ga[2].L, 213.5, 1); near('가 L₃', ga[3].L, 302.1, 1);
near('나 a₁', gn[1].a, 7.898, 3); near('나 a₂', gn[2].a, -1.711, 3); near('나 a₃', gn[3].a, 9.980, 3);
near('나 L₁', gn[1].L, 152.1, 1); near('나 L₂', gn[2].L, 180.7, 1); near('나 L₃', gn[3].L, 223.0, 1);
near('고친 갱신 L₂', r1[2].L, 101.40, 2); near('고친 갱신 L₃', r1[3].L, 96.73, 2);

console.log('[2칸 y = ax + b, 시트 ②]');
var r2 = P.gd2(0, 0, 0.1, 100, 28, 'ok');
near('첫 갱신 a', r2[1].a, 2.257, 3); near('첫 갱신 b', r2[1].b, 2.203, 3); near('첫 갱신 손실', r2[1].L, 59.32, 2);
near('100번 뒤 a', r2[100].a, 1.98, 2); near('100번 뒤 b', r2[100].b, 10.03, 2); near('100번 뒤 손실', r2[100].L, 0.037, 3);
near('a 의 최댓값', Math.max.apply(null, r2.map(function (r) { return r.a; })), 2.933, 3);
var bs = P.best2(28); near('최소제곱 a*', bs.a, 1.98, 3); near('최소제곱 b*', bs.b, 10.027, 3); near('최소 손실', bs.L, 0.037, 3);
var H = P.hess2(28);
near('λmax', H.lmax, 6.553, 3); near('λmin', H.lmin, 1.780, 3); near('벽 2/λmax', H.wall, 0.305, 3);
near('판별 √ 안 22.78', H.disc, 22.78, 2); near('조건수(28)', H.cond, 3.7, 1);
var H0 = P.hess2(0); near('기준 0: λmax', H0.lmax, 1632, 0); near('기준 0: λmin', H0.lmin, 0.0071, 4);
near('기준 0: 벽 2/λmax', H0.wall, 0.0012, 4);
yes('기준 0: 조건수 약 23만 배 (' + Math.round(H0.cond) + ')', H0.cond > 225000 && H0.cond < 235000);
var Hm = P.hess2(28.5); near('기준 28.5: λ₁', Hm.lmax, 5.833, 3); near('기준 28.5: λ₂', Hm.lmin, 2, 3); near('기준 28.5: 조건수', Hm.cond, 2.92, 2);
[[0.1, 0.345, 0.822], [0.3, 0.966, 0.466], [0.35, 1.29, 0.38]].forEach(function (q) {
  near('표 3-9 k=' + q[0] + ' 가파른 배수', Math.abs(1 - q[0] * H.lmax), q[1], q[1] < 1 ? 3 : 2);
  near('표 3-9 k=' + q[0] + ' 완만한 배수', Math.abs(1 - q[0] * H.lmin), q[2], q[2] === 0.38 ? 2 : 3);
});
near('k=0.3 100번 뒤 손실', P.gd2(0, 0, 0.3, 100, 28)[100].L, 0.090, 3);
var r35 = P.gd2(0, 0, 0.35, 3, 28);
near('k=0.35 L₁', r35[1].L, 102.61, 2); near('k=0.35 L₂', r35[2].L, 154.68, 2); near('k=0.35 L₃', r35[3].L, 256.38, 2);
yes('k=0.35 100번 뒤 발산', P.gd2(0, 0, 0.35, 100, 28)[100].L > 1e6);
var d0 = P.gd2(0, 0, 0.1, 5, 0);
yes('기준 0, k=0.1: 다섯 번 만에 10^24 수준 (' + d0[5].L.toExponential(2) + ')', Math.round(Math.log10(d0[5].L)) === 24);
near('기준 0, k=0.001: 100번 뒤 손실', P.gd2(0, 0, 0.001, 100, 0)[100].L, 7.41, 2);
near('기준 0, k=0.001: 완만한 배수', 1 - 0.001 * H0.lmin, 0.99999, 5);

console.log('[예시 3-1 두 학생, 시트 ⑤]');
var A = P.gd2(0, 0, 0.1, 30, 28, 'A'), B = P.gd2(0, 0, 0.1, 100, 28, 'B');
near('A L₁', A[1].L, 258.26, 2); near('A L₂', A[2].L, 560.96, 2); near('A L₃', A[3].L, 1333.51, 2);
near('B L₁', B[1].L, 58.50, 2); near('B L₂', B[2].L, 47.57, 2); near('B L₃', B[3].L, 45.28, 2); near('B L₄', B[4].L, 44.72, 2);
near('B 멈춘 손실', B[100].L, 44.52, 2); near('B 멈춘 a', B[100].a, 3.077, 3); near('B 멈춘 b', B[100].b, 3.077, 3);
near('멈춘 점의 진짜 ∂L/∂b', B[100].gb, -12.8, 1);
near('시트 ⑤ A a₂', A[2].a, -6.163, 3);

console.log('[3칸 두 층 한 표본, 시트 ③]');
var p = { w1: 0.5, b1: 0.5, w2: 1, b2: 0.5 };
var bw = P.bwd(p, 2, 14.2, 1);
near('z', bw.f.z, 1.5, 1); near('h', bw.f.h, 1.5, 1); near('ŷ', bw.f.yh, 2.0, 1); near('L', bw.f.L, 148.84, 2);
near('∂L/∂ŷ', bw.dyh, -24.4, 1); near('∂L/∂w₂', bw.dw2, -36.6, 1); near('∂L/∂b₂', bw.db2, -24.4, 1);
near('∂L/∂h', bw.dh, -24.4, 1); near('∂h/∂z', bw.dhdz, 1, 0); near('∂L/∂z', bw.dz, -24.4, 1);
near('∂L/∂w₁', bw.dw1, -48.8, 1); near('∂L/∂b₁', bw.db1, -24.4, 1);

console.log('[4칸 수치 미분 검산, ε = 0.001]');
var lf = function (q) { return P.fwd(q, 2, 14.2, 1).L; };
var ng = P.numGrad(lf, p, 'w1', 0.001);
near('L(w₁+ε)', ng.Lp, 148.791204, 6); near('L(w₁−ε)', ng.Lm, 148.888804, 6);
['w1', 'b1', 'w2', 'b2'].forEach(function (k) {
  var n = P.numGrad(lf, p, k, 0.001).num, b = bw['d' + k];
  yes(k + ': 수치 미분 ' + n.toFixed(4) + ' vs 역전파 ' + b.toFixed(4) + ', 차이 ' + Math.abs(n - b).toExponential(1) + ' (열째 자리 아래)', Math.abs(n - b) < 1e-9);
});
var pk = { w1: 0.5, b1: -0.999, w2: 1, b2: 0.5 }; // z = 0.001, 꺾임 근처
var nk = P.numGrad(lf, pk, 'b1', 0.01).num, bk = P.bwd(pk, 2, 14.2, 1).db1;
yes('ReLU 꺾임 근처(z=0.001, ε=0.01)는 거짓 불일치: 상대 오차 ' + P.relErr(nk, bk).toExponential(1), P.relErr(nk, bk) > 1e-3);

console.log('[두 층 전체 학습, 시트 ④]');
var p0 = { w1: 0.5, b1: 0.5, w2: 0.5, b2: 0.5 };
var tr = P.train(p0, 0.02, 149, 1);
near('처음 손실', tr[0].L, 111.1425, 4);
near('22번째 손실', tr[22].L, 0.037, 3);
var first = -1; for (var i = 0; i < tr.length; i++) if (Number(tr[i].L.toFixed(3)) <= 0.037) { first = i; break; }
yes('손실이 처음 0.037 이 되는 번째: ' + first, first === 22);
var z = P.zList(tr[149].p);
near('끝(149번) z 최솟값', Math.min.apply(null, z), 1.25, 2); near('끝(149번) z 최댓값', Math.max.apply(null, z), 4.87, 2);
near('끝 손실 = 2칸 최소 손실', tr[149].L, bs.L, 4);
var z0 = P.zList(p0); near('처음 x=−2 표본 z', z0[0], -0.5, 1); near('처음 x=−1 표본 z', z0[1], 0, 1);
var dead = P.train({ w1: 0.5, b1: -2, w2: 0.5, b2: 0.5 }, 0.02, 150, 1);
yes('죽은 뉴런: 모든 z < 0', P.zList(dead[0].p).every(function (v) { return v < 0; }));
yes('죽은 뉴런: ∂L/∂w₁ = ∂L/∂b₁ = ∂L/∂w₂ = 0', dead[0].g.w1 === 0 && dead[0].g.b1 === 0 && dead[0].g.w2 === 0);
near('죽은 뉴런: 150번 뒤 b₂', dead[150].p.b2, 10.99, 2);
near('y 의 평균', P.Y.reduce(function (s, v) { return s + v; }, 0) / 6, 11.02, 2);

/* ===== 교재 PART3-A 새양식 v1.1 대조 (2026-12-19 추가) ===== */
console.log('[v1.1 <표 8> 학습률에 따른 공비와 5걸음 뒤 (y = ax, 시작 0)]');
[[0.05, 0.683, 3.032, 93.53], [0.1, 0.367, 3.540, 92.64], [3 / 19, 0.000, 3.563, 92.63], [0.2, -0.267, 3.568, 92.63],
 [0.3, -0.900, 5.667, 106.65], [6 / 19, -1.000, 7.126, 132.84], [0.35, -1.217, 13.062, 378.39]].forEach(function (q) {
  var rr = P.gd1(0, q[0], 5), kk = q[0].toFixed(3);
  near('k=' + kk + ' 공비 1 − kL″', P.ratio1(q[0]), q[1], 3);
  near('k=' + kk + ' 5걸음 뒤 a', rr[5].a, q[2], 3);
  near('k=' + kk + ' 5걸음 뒤 손실', rr[5].L, q[3], 2);
});
near('벽 2/L″ = 6/19', P.wall1(), 0.316, 3);
var k32 = P.gd1(0, 0.32, 30);
near('k=0.32 공비', P.ratio1(0.32), -1.027, 3); near('k=0.32 첫 갱신 손실', k32[1].L, 135.01, 2); near('k=0.32 30번 뒤 손실', k32[30].L, 287.64, 2);
near('k=6/19: 4걸음 뒤 다시 0 근처', P.gd1(0, 6 / 19, 4)[4].a, 0, 3);
near('합으로 쓴 손실의 휨 2Σx² = 38', 6 * P.d2L1(), 38, 0); near('합으로 쓴 손실의 벽 1/19', 2 / (6 * P.d2L1()), 0.0526, 4);
near('표 가·나 함정 카드 손실 L(−1.128)', P.L1(-1.128), 162.32, 2);
console.log('[v1.1 <표 9> 이차함수 f(u) = cu², c = 0.5, u₀ = 1]');
[[0.5, [1, 0.5, 0.25]], [1, [1, 0]], [1.5, [1, -0.5, 0.25, -0.125]], [2, [1, -1, 1, -1]], [2.2, [1, -1.2, 1.44, -1.728]]].forEach(function (q) {
  var path = P.quadPath(0.5, 1, q[0], q[1].length - 1).map(function (r) { return Number(r.a.toFixed(4)); });
  yes('k=' + q[0] + ': ' + path.join(' → '), path.join() === q[1].join());
});
near('f(u) = cu² 공비 1 − 2ck (c=0.5, k=1.5)', P.quadRatio(0.5, 1.5), -0.5, 3);
console.log('[v1.1 <표 10> 입력 단위와 조건수, 휨 최댓값 H]');
near('기온 그대로 H', P.H2(0), 1632.3, 1); near('기온 그대로 작은 휨', P.hess2(0).lmin, 0.0071, 4);
yes('기온 그대로 조건수 약 228,000배 (' + Math.round(P.hess2(0).cond) + ')', Math.round(P.hess2(0).cond / 1000) === 228);
near('기온 그대로 벽 2/H', 2 / P.H2(0), 0.0012, 4);
near('기준 28 H', P.H2(28), 6.553, 3); near('기준 28 벽 2/H', 2 / P.H2(28), 0.305, 3);
near('중심화 28.5 H', P.H2(28.5), 5.833, 3); near('중심화 28.5 벽 2/H', 2 / P.H2(28.5), 0.343, 3);
near('2칸 k=0.3 100번 뒤 손실', P.gd2(0, 0, 0.3, 100, 28)[100].L, 0.090, 3);
yes('2칸 k=0.31 100번 뒤 약 26,600 (' + Math.round(P.gd2(0, 0, 0.31, 100, 28)[100].L) + ')', Math.abs(P.gd2(0, 0, 0.31, 100, 28)[100].L / 26600 - 1) < 0.01);
yes('2칸 k=0.32 100번 뒤 약 60억 (' + P.gd2(0, 0, 0.32, 100, 28)[100].L.toExponential(2) + ')', Math.abs(P.gd2(0, 0, 0.32, 100, 28)[100].L / 6e9 - 1) < 0.05);
yes('2칸 k=0.35 100번 뒤 약 10²⁴ (' + P.gd2(0, 0, 0.35, 100, 28)[100].L.toExponential(2) + ')', Math.round(Math.log10(P.gd2(0, 0, 0.35, 100, 28)[100].L)) === 24);
console.log('[v1.1 2장 나 5) 절댓값 손실과 제곱 손실]');
near('M(2) 최소 절댓값 손실', P.absM(2), 1.75, 2); near('L(1.6) 최소 제곱 손실', P.sqQ(1.6), 4.05, 2); near('제곱 손실의 휨', P.sqD2(), 15, 0);
near('M 왼쪽 기울기', (P.absM(2) - P.absM(2 - 1e-6)) / 1e-6, -0.5, 3); near('M 오른쪽 기울기', (P.absM(2 + 1e-6) - P.absM(2)) / 1e-6, 1.5, 3);
var pa = P.gdFn(P.absM, P.absDM, 0.5, 0.05, 200), tail = pa.slice(100).map(function (r) { return r.a; });
yes('절댓값: k=0.05 로 2 근처 1.95~2.025 를 오감 (' + Math.min.apply(null, tail).toFixed(3) + '~' + Math.max.apply(null, tail).toFixed(3) + ')', Math.abs(Math.min.apply(null, tail) - 1.95) < 1e-9 && Math.abs(Math.max.apply(null, tail) - 2.025) < 1e-9);
var pq = P.gdFn(P.sqQ, P.sqDQ, 0.5, 0.05, 60);
near('제곱: k=0.05 로 1.6 에 다가감', pq[60].a, 1.6, 3);
console.log('[v1.1 2장 나 6) 시작점과 볼록성]');
var q1 = P.gdFn(P.quart, P.dQuart, -0.1, 0.05, 500), q2 = P.gdFn(P.quart, P.dQuart, 0.2, 0.05, 500);
near('사차: 시작 −0.1 → 도착', q1[500].a, -1.0575, 4); near('사차: 그때 f', q1[500].L, -1.5148, 4);
near('사차: 시작 0.2 → 도착', q2[500].a, 0.9304, 4); near('사차: 그때 f', q2[500].L, -0.5167, 4);
[0.5, -0.5, -0.9].forEach(function (u0) { near('삼차 u₀=' + u0 + ' → 극소 1', P.gdFn(P.cubic, P.dCubic, u0, 0.1, 60)[60].a, 1, 3); });
[-1.1, -1.5].forEach(function (u0) { var c = P.gdFn(P.cubic, P.dCubic, u0, 0.1, 60); yes('삼차 u₀=' + u0 + ' → 끝없이 내려감', c[c.length - 1].a < -1e3); });
console.log('[v1.1 <표 12> 층 수 m 과 기울기 소실 · 폭발]');
near('0.25¹⁰ (× 10⁷)', P.chainProduct(0.25, 10) * 1e7, 9.5, 1); near('0.9⁵⁰', P.chainProduct(0.9, 50), 0.0052, 4);
near('1.1⁵⁰', P.chainProduct(1.1, 50), 117.4, 1); near('1.5¹⁰', P.chainProduct(1.5, 10), 57.7, 1);
console.log('[v1.1 죽은 뉴런과 역전파 한 단계]');
near('b₁ = −2: 150번 뒤 손실', dead[150].L, 11.47, 2);
var st = P.bpStep(p, 2, 14.2, 0.01, 1);
yes('역전파 한 단계(k=0.01): 손실이 148.84 → ' + st.L1.toFixed(2) + ' 로 줄어듦', st.L1 < st.L0);

console.log('\n결과: 통과 ' + pass + ' / ' + (pass + fail) + (fail ? '  — 실패 ' + fail : '  — 모두 통과'));
process.exit(fail ? 1 : 0);
