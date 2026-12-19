/* Part 3 기울기 원정대 — 계산 함수 모음 (의존성 없음)
 * 브라우저: window.P3 · node: module.exports. 값의 원천: PART3-A 교재 새양식 v1.1(옛 원고 v8과 값이 같음) · 실습B 엑셀 시트 ①~⑤.
 * 기호는 교재와 같다: 학습률 k, 손실 L, 휨 L″, 이차함수 f(u) = cu², 층 수 m, 휨 최댓값 H.
 * 자료: 기온 26~31 °C 와 냉방 전력량(백 kWh) 6쌍 — 교육용 가상 데이터.
 *   L1/dL1/gd1 : 1칸 y = ax          cardPath : 원정대 카드(셋째 자리 값으로 이어 계산)
 *   L2/grad2/gd2/hess2 : 2칸 y = ax + b (mode 'ok' 바른 · 'A' 부호 반대 · 'B' ∂L/∂b 에 x)
 *   fwd/bwd/numGrad : 3·4칸 두 층 한 표본      lossAll/gradAll/train : 두 층 전체 학습
 */
(function (root) {
  'use strict';
  var TEMP = [26, 27, 28, 29, 30, 31];
  var Y = [6.1, 7.8, 10.3, 11.9, 14.2, 15.8];
  var N = 6;
  function xs(base) { if (base === undefined) base = 28; return TEMP.map(function (t) { return t - base; }); }
  // 소수 셋째 자리 반올림(0 에서 먼 쪽, 엑셀 ROUND 와 같음)
  function r3(v) { var s = v < 0 ? -1 : 1; return s * Math.round(Math.abs(v) * 1000 + 1e-7) / 1000; }

  /* ---------- 1칸 y = ax ---------- */
  function L1(a, base) { var x = xs(base), s = 0; for (var i = 0; i < N; i++) { var e = a * x[i] - Y[i]; s += e * e; } return s / N; }
  function dL1(a, base) { var x = xs(base), s = 0; for (var i = 0; i < N; i++) s += (a * x[i] - Y[i]) * x[i]; return 2 * s / N; }
  function d2L1(base) { var x = xs(base), s = 0; for (var i = 0; i < N; i++) s += x[i] * x[i]; return 2 * s / N; }
  function best1(base) {
    var x = xs(base), sxy = 0, sxx = 0;
    for (var i = 0; i < N; i++) { sxy += x[i] * Y[i]; sxx += x[i] * x[i]; }
    return { a: sxy / sxx, L: L1(sxy / sxx, base), sxy: sxy, sxx: sxx };
  }
  // sign 1: a ← a − k·L′(바른 갱신), −1: a ← a + k·L′(부호 반대)
  function gd1(a0, k, steps, sign, base) {
    var rows = [], a = a0; if (!sign) sign = 1;
    for (var t = 0; t <= steps; t++) {
      var g = dL1(a, base), L = L1(a, base), nx = a - sign * k * g;
      rows.push({ t: t, a: a, L: L, g: g, next: nx });
      if (!isFinite(L) || L > 1e300) break;
      a = nx;
    }
    return rows;
  }

  /* ---------- 원정대 카드 ---------- */
  function cardSlope(a) { return r3(dL1(a, 28)); }           // 카드 뒷면: 카드에 적힌 a 로 계산해 셋째 자리
  function cardNext(a, g, k) { return r3(a - k * g); }       // 다음 위치도 셋째 자리
  function cardPath(k, stop, maxSteps) {
    if (!k) k = 0.05; if (!stop) stop = 0.4; if (!maxSteps) maxSteps = 60;
    var path = [], a = 0;
    for (var i = 0; i < maxSteps; i++) {
      var g = cardSlope(a); path.push({ a: a, g: g });
      if (Math.abs(g) < stop) break;
      a = cardNext(a, g, k);
    }
    return path;
  }
  function cardTrap(k) { if (!k) k = 0.05; return r3(0 + k * cardSlope(0)); }  // 부호를 반대로 쓴 첫걸음

  /* ---------- 2칸 y = ax + b ---------- */
  function L2(a, b, base) { var x = xs(base), s = 0; for (var i = 0; i < N; i++) { var e = a * x[i] + b - Y[i]; s += e * e; } return s / N; }
  function grad2(a, b, base) {
    var x = xs(base), ga = 0, gb = 0;
    for (var i = 0; i < N; i++) { var e = a * x[i] + b - Y[i]; ga += e * x[i]; gb += e; }
    return [2 * ga / N, 2 * gb / N];
  }
  function gd2(a0, b0, k, steps, base, mode) {
    var rows = [], a = a0, b = b0; mode = mode || 'ok';
    for (var t = 0; t <= steps; t++) {
      var L = L2(a, b, base), g = grad2(a, b, base);
      var gbUsed = mode === 'B' ? g[0] : g[1];           // 학생 B: ∂L/∂b 도 x 를 곱해 계산(= ∂L/∂a)
      var s = mode === 'A' ? -1 : 1;                      // 학생 A: 부호 반대
      rows.push({ t: t, a: a, b: b, L: L, ga: g[0], gb: g[1], gbUsed: gbUsed });
      if (!isFinite(L) || L > 1e300) break;
      var na = a - s * k * g[0], nb = b - s * k * gbUsed;  // 옛값으로 동시 갱신
      a = na; b = nb;
    }
    return rows;
  }
  function best2(base) {
    var x = xs(base), mx = 0, my = 0, sxy = 0, sxx = 0, i;
    for (i = 0; i < N; i++) { mx += x[i] / N; my += Y[i] / N; }
    for (i = 0; i < N; i++) { sxy += (x[i] - mx) * (Y[i] - my); sxx += (x[i] - mx) * (x[i] - mx); }
    var a = sxy / sxx, b = my - a * mx;
    return { a: a, b: b, L: L2(a, b, base) };
  }
  // 헤세 행렬 [[h11, h12], [h12, h22]] 과 두 고윳값(두 방향의 휨)
  function hess2(base) {
    var x = xs(base), sxx = 0, sx = 0;
    for (var i = 0; i < N; i++) { sxx += x[i] * x[i]; sx += x[i]; }
    var h11 = 2 * sxx / N, h12 = 2 * sx / N, h22 = 2;
    var tr = h11 + h22, det = h11 * h22 - h12 * h12, disc = tr * tr - 4 * det;
    var lmax = (tr + Math.sqrt(disc)) / 2, lmin = det / lmax;   // 작은 값은 det/λmax 로(빼기 오차 피하기)
    return { h11: h11, h12: h12, h22: h22, tr: tr, det: det, disc: disc, lmax: lmax, lmin: lmin, cond: lmax / lmin, wall: 2 / lmax };
  }

  /* ---------- 3·4칸 두 층: z = w₁x + b₁, h = ReLU(z), ŷ = w₂h + b₂ ---------- */
  function relu(z) { return z > 0 ? z : 0; }
  function fwd(p, x, y, sw) {
    if (sw === undefined) sw = 1;
    var z = p.w1 * x + p.b1, h = sw ? relu(z) : z, yh = p.w2 * h + p.b2, e = yh - y;
    return { z: z, h: h, yh: yh, L: e * e };
  }
  function bwd(p, x, y, sw) {
    if (sw === undefined) sw = 1;
    var f = fwd(p, x, y, sw);
    var dyh = 2 * (f.yh - y);            // 뒤로 ① 출발
    var dw2 = dyh * f.h;                 // ② 곱셈: 짝 h
    var db2 = dyh * 1;                   // ③ 덧셈: 그대로
    var dh = dyh * p.w2;                 // ④ 곱셈: 짝 w₂
    var dhdz = sw ? (f.z > 0 ? 1 : 0) : 1; // ⑤ ReLU: 켜지면 1, z ≤ 0 이면 0 (ReLU′(0) = 0 약속)
    var dz = dh * dhdz;                  // ⑥
    var dw1 = dz * x;                    // ⑦ 곱셈: 짝 x
    var db1 = dz * 1;                    // ⑧ 덧셈
    return { f: f, dyh: dyh, dw2: dw2, db2: db2, dh: dh, dhdz: dhdz, dz: dz, dw1: dw1, db1: db1 };
  }
  function copyP(p) { return { w1: p.w1, b1: p.b1, w2: p.w2, b2: p.b2 }; }
  // 중앙 차분 (L(p+ε) − L(p−ε)) / (2ε)
  function numGrad(lossFn, p, key, eps) {
    var q1 = copyP(p), q2 = copyP(p); q1[key] += eps; q2[key] -= eps;
    var Lp = lossFn(q1), Lm = lossFn(q2);
    return { Lp: Lp, Lm: Lm, num: (Lp - Lm) / (2 * eps) };
  }
  function relErr(a, b) { var d = Math.abs(a) + Math.abs(b); return d === 0 ? 0 : Math.abs(a - b) / d; }

  function lossAll(p, sw, base) { var x = xs(base), s = 0; for (var i = 0; i < N; i++) s += fwd(p, x[i], Y[i], sw).L; return s / N; }
  // 갈림길 규칙: 표본 6개의 기울기를 더해 평균
  function gradAll(p, sw, base) {
    var x = xs(base), g = { w1: 0, b1: 0, w2: 0, b2: 0 };
    for (var i = 0; i < N; i++) { var d = bwd(p, x[i], Y[i], sw); g.w1 += d.dw1 / N; g.b1 += d.db1 / N; g.w2 += d.dw2 / N; g.b2 += d.db2 / N; }
    return g;
  }
  function train(p0, k, steps, sw, base) {
    var rows = [], p = copyP(p0);
    for (var t = 0; t <= steps; t++) {
      var L = lossAll(p, sw, base), g = gradAll(p, sw, base);
      rows.push({ t: t, p: copyP(p), L: L, g: g });
      if (!isFinite(L) || L > 1e300) break;
      p = { w1: p.w1 - k * g.w1, b1: p.b1 - k * g.b1, w2: p.w2 - k * g.w2, b2: p.b2 - k * g.b2 };
    }
    return rows;
  }
  function zList(p, base) { return xs(base).map(function (x) { return p.w1 * x + p.b1; }); }

  /* ---------- 교재 v1.1 보강: 일반 경사하강 · 이차함수 f(u) = cu² · 손실함수 · 비볼록 · 소실/폭발 ---------- */
  // 함수 f, 도함수 df 로 갱신 u ← u − sign·k·f′(u). 멈춤: steps 번, 또는 발산
  function gdFn(f, df, u0, k, steps, sign) {
    if (!sign) sign = 1;
    var rows = [], u = u0;
    for (var t = 0; t <= steps; t++) {
      var L = f(u), g = df(u), nx = u - sign * k * g;
      rows.push({ t: t, a: u, L: L, g: g, next: nx });
      if (!isFinite(L) || Math.abs(u) > 1e12) break;
      u = nx;
    }
    return rows;
  }
  // 1칸(y = ax)의 공비 1 − kL″ 와 학습률의 벽 2/L″
  function ratio1(k, base) { return 1 - k * d2L1(base); }
  function wall1(base) { return 2 / d2L1(base); }
  // 이차함수 f(u) = cu²: 휨 f″ = 2c, 갱신 u ← (1 − 2ck)u
  function quadF(c) { return function (u) { return c * u * u; }; }
  function quadDF(c) { return function (u) { return 2 * c * u; }; }
  function quadRatio(c, k) { return 1 - 2 * c * k; }
  function quadPath(c, u0, k, steps) { return gdFn(quadF(c), quadDF(c), u0, k, steps); }
  // 점 네 개 (1, 0), (2, 5), (3, 2), (4, 8) 에 y = ax: 절댓값 손실 M(a) 와 제곱 손실 L(a)
  var PX = [1, 2, 3, 4], PY = [0, 5, 2, 8];
  function absM(a) { var s = 0; for (var i = 0; i < 4; i++) s += Math.abs(a * PX[i] - PY[i]); return s / 4; }
  function absDM(a) { var s = 0; for (var i = 0; i < 4; i++) { var e = a * PX[i] - PY[i]; s += (e > 0 ? 1 : e < 0 ? -1 : 0) * PX[i]; } return s / 4; }
  function sqQ(a) { var s = 0; for (var i = 0; i < 4; i++) { var e = a * PX[i] - PY[i]; s += e * e; } return s / 4; }
  function sqDQ(a) { var s = 0; for (var i = 0; i < 4; i++) s += (a * PX[i] - PY[i]) * PX[i]; return 2 * s / 4; }
  function sqD2() { var s = 0; for (var i = 0; i < 4; i++) s += PX[i] * PX[i]; return 2 * s / 4; }
  // 비볼록: 사차 f(a) = a⁴ − 2a² + 0.5a, 삼차 g(u) = u³ − 3u
  function quart(a) { return a * a * a * a - 2 * a * a + 0.5 * a; }
  function dQuart(a) { return 4 * a * a * a - 4 * a + 0.5; }
  function cubic(u) { return u * u * u - 3 * u; }
  function dCubic(u) { return 3 * u * u - 3; }
  // 층 수 m, 인수가 모두 r 인 국소 미분의 곱 rᵐ
  function chainProduct(r, m) { return Math.pow(r, m); }
  // 역전파 한 단계: 기울기를 구한 뒤 네 매개변수를 함께 고친다
  function bpStep(p, x, y, k, sw) {
    var d = bwd(p, x, y, sw);
    var q = { w1: p.w1 - k * d.dw1, b1: p.b1 - k * d.db1, w2: p.w2 - k * d.dw2, b2: p.b2 - k * d.db2 };
    return { d: d, p: q, L0: d.f.L, L1: fwd(q, x, y, sw).L };
  }
  // 2칸 휨 최댓값 H 와 그 벽 2/H (일반 손실의 학습률 기준 k < 2/H)
  function H2(base) { return hess2(base).lmax; }

  var P3 = {
    TEMP: TEMP, Y: Y, N: N, xs: xs, r3: r3,
    L1: L1, dL1: dL1, d2L1: d2L1, best1: best1, gd1: gd1,
    cardSlope: cardSlope, cardNext: cardNext, cardPath: cardPath, cardTrap: cardTrap,
    L2: L2, grad2: grad2, gd2: gd2, best2: best2, hess2: hess2,
    relu: relu, fwd: fwd, bwd: bwd, numGrad: numGrad, relErr: relErr,
    lossAll: lossAll, gradAll: gradAll, train: train, zList: zList, copyP: copyP,
    gdFn: gdFn, ratio1: ratio1, wall1: wall1, quadF: quadF, quadDF: quadDF, quadRatio: quadRatio, quadPath: quadPath,
    PX: PX, PY: PY, absM: absM, absDM: absDM, sqQ: sqQ, sqDQ: sqDQ, sqD2: sqD2,
    quart: quart, dQuart: dQuart, cubic: cubic, dCubic: dCubic, chainProduct: chainProduct, bpStep: bpStep, H2: H2
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = P3; else root.P3 = P3;
})(this);
