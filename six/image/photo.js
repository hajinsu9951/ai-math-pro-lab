/* 사진의 화소값으로 하는 계산. 색 보정(경사하강법)과 선명화 필터
   pix_a.js 색종이와 문구류(가로 600), pix_b.js 흐린 색종이 사진(1428×1071, 원래 크기) */
window.PH = (() => {
const RGB = ['R', 'G', 'B'], mem = {}, N = 6;           // N: 한 자리에서 모으는 정사각형의 한 변
const load = k => mem[k] || (mem[k] = new Promise((ok, no) => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); ok({ w: im.width, h: im.height, d: x.getImageData(0, 0, im.width, im.height).data }); }; im.onerror = no; im.src = window.PIX[k]; }));
const at = (P, x, y) => { const i = (y * P.w + x) * 4; return [P.d[i], P.d[i + 1], P.d[i + 2]]; };
const put = (cv, P) => { cv.width = P.w; cv.height = P.h; cv.getContext('2d').putImageData(new ImageData(P.d instanceof Uint8ClampedArray ? P.d : new Uint8ClampedArray(P.d), P.w, P.h), 0, 0); };
/* 한 자리(x, y)를 가운데로 하는 N×N칸의 짝 */
const area = (S, O, [x, y]) => { const out = [], h = N / 2; x = Math.max(h, Math.min(S.w - h, x)); y = Math.max(h, Math.min(S.h - h, y)); for (let j = y - h; j < y + h; j++) for (let i = x - h; i < x + h; i++) out.push([at(S, i, j), at(O, i, j)]); return out; };
const pairs = (S, O, L) => L.flatMap(p => area(S, O, p));
const ID = [[1, 0], [1, 0], [1, 0]];
/* 채널마다의 평균제곱오차와 셋의 평균. 제한과 반올림 전의 값으로 구한다 */
const mse = (P, co) => { const r = [0, 1, 2].map(c => P.reduce((s, [x, y]) => s + (co[c][0] * x[c] + co[c][1] - y[c]) ** 2, 0) / P.length); return { ch: r, all: (r[0] + r[1] + r[2]) / 3 }; };
/* 한 채널의 경사하강법. x와 y를 255로 나누어 a = 1, β = 0에서 시작한다. 두 기울기는 모두 갱신 전의 계수로 구한다 */
const train = (P, c, eta, n, keep = 60) => { const m = P.length, U = P.map(p => p[0][c] / 255), V = P.map(p => p[1][c] / 255); let a = 1, b = 0; const hist = [], every = Math.max(1, Math.round(n / keep)); let uu = 0, u1 = 0, uv = 0, v1 = 0, vv = 0; U.forEach((u, i) => { uu += u * u; u1 += u; uv += u * V[i]; v1 += V[i]; vv += V[i] * V[i]; }); uu /= m; u1 /= m; uv /= m; v1 /= m; vv /= m;
  const L = () => (a * a * uu + b * b + vv + 2 * a * b * u1 - 2 * a * uv - 2 * b * v1) * 65025; hist.push([0, L()]);
  for (let i = 1; i <= n; i++) { const ga = 2 * (a * uu + b * u1 - uv), gb = 2 * (a * u1 + b - v1); a -= eta * ga; b -= eta * gb; if (!isFinite(a) || Math.abs(a) > 1e6) { hist.push([i, Infinity]); break; } if (i % every === 0 || i === n) hist.push([i, L()]); }
  return { a, b: 255 * b, hist }; };
const clip = v => Math.max(0, Math.min(255, Math.round(v)));
const apply = (P, co) => { const d = new Uint8ClampedArray(P.d.length); for (let i = 0; i < d.length; i += 4) { d[i] = P.d[i] * co[0][0] + co[0][1]; d[i + 1] = P.d[i + 1] * co[1][0] + co[1][1]; d[i + 2] = P.d[i + 2] * co[2][0] + co[2][1]; d[i + 3] = 255; } return { w: P.w, h: P.h, d }; };
/* n×n 영역의 합. 가장자리 밖은 가장 가까운 화소값으로 대신한다 */
const nbr = (P, x, y, n, c = 0) => { const h = (n - 1) / 2, o = []; for (let j = y - h; j <= y + h; j++) for (let i = x - h; i <= x + h; i++) o.push(at(P, Math.max(0, Math.min(P.w - 1, i)), Math.max(0, Math.min(P.h - 1, j)))[c]); return o; };
const one = (P, x, y, n, k, c = 0) => { const a = nbr(P, x, y, n, c), s = a.reduce((p, q) => p + q, 0), m = s / (n * n), d = at(P, x, y)[c]; return { d, sum: s, mean: m, raw: d + k * (d - m), v: clip(d + k * (d - m)) }; };
/* 사진 전체에 선명화 필터를 한 번 건다. 누적합을 써서 크기가 커도 빠르다 */
const sharp = (P, n, k) => { const { w, h } = P, r = (n - 1) / 2, d = new Uint8ClampedArray(P.d.length), T = new Float32Array(w * h), cx = i => i < 0 ? 0 : i >= w ? w - 1 : i, cy = i => i < 0 ? 0 : i >= h ? h - 1 : i;
  for (let c = 0; c < 3; c++) { for (let y = 0; y < h; y++) { let s = 0; for (let i = -r; i <= r; i++) s += P.d[(y * w + cx(i)) * 4 + c]; for (let x = 0; x < w; x++) { T[y * w + x] = s; s += P.d[(y * w + cx(x + r + 1)) * 4 + c] - P.d[(y * w + cx(x - r)) * 4 + c]; } }
    for (let x = 0; x < w; x++) { let s = 0; for (let j = -r; j <= r; j++) s += T[cy(j) * w + x]; for (let y = 0; y < h; y++) { const i = (y * w + x) * 4 + c, v = P.d[i]; d[i] = Math.round(v + k * (v - s / (n * n))); s += T[cy(y + r + 1) * w + x] - T[cy(y - r) * w + x]; } } }
  for (let i = 3; i < d.length; i += 4) d[i] = 255; return { w, h, d }; };
const SPOT = {
  a: { tr: [[70, 180], [155, 60], [400, 70], [290, 200], [220, 330], [540, 250], [35, 350]], va: [[110, 250], [190, 95], [500, 60], [340, 220], [330, 300], [500, 330], [60, 375]] },
  b: { tr: [[360, 80], [470, 140], [300, 330], [168, 118], [42, 217], [13, 288], [370, 27]], va: [[330, 110], [540, 180], [345, 378], [516, 34], [60, 249], [21, 200], [371, 286]] }
};
const EDGE = [['① 주황과 청록', 296, 306], ['② 청록과 빨강', 601, 611], ['③ 빨강과 파랑', 728, 738]];   // 세로 300째 줄
return { RGB, N, load, at, put, area, pairs, mse, train, clip, apply, nbr, one, sharp, ID, SPOT, EDGE };
})();
