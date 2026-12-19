/* PART1-A 실습 페이지 공통 화면 조각: 예시 고르기 + 글 · 단어 편집기 (TF · P1EX · Lab 필요) */
(function () {
  'use strict';
  var esc = function (s) { return Lab.esc(s); };
  var COUNT_NAMES = { char: '글자 그대로 (엑셀 ② 시트)', noun: '명사 + 조사만 (정답 코드 칸 12)', prefix: '명사 목록 앞부분 맞춤 (칸 8 설정 2)', space: '띄어쓰기 낱말 그대로 (설정 1)' };
  function splitWords(s) { return String(s || '').split(/[\n,，、·]+|\s{2,}/).map(function (x) { return x.trim(); }).filter(Boolean); }
  function parseSame(s) {
    var o = {};
    String(s || '').split(/[\n,]+/).forEach(function (p) { var m = p.split(/=|→|->/); if (m.length === 2 && m[0].trim() && m[1].trim()) o[m[0].trim()] = m[1].trim(); });
    return o;
  }
  // 예시 객체 → 계산 모델
  function model(ex) {
    if (ex.count === 'table') return { docs: ex.docs, words: ex.words, tfTable: ex.tfTable };
    return { docs: ex.docs, words: ex.words };
  }
  function countOf(ex, sel) { return ex.count === 'table' ? 'char' : (sel || ex.count); }

  /* 편집기: 글(또는 TF 표) · 단어 목록 · 셈 방식 */
  function editor(el, ex, onChange, opts) {
    opts = opts || {};
    if (typeof el === 'string') el = document.getElementById(el);
    var h = [];
    if (ex.count === 'table') {
      h.push('<p class="ex-note">교재는 이 예를 글이 아니라 TF 표로 줍니다. 칸의 숫자를 바꾸면 바로 다시 계산합니다.</p>');
      h.push('<div class="tbl-wrap" tabindex="0"><table class="t small"><thead><tr><th>단어</th>' + ex.docs.map(function (d) { return '<th>' + esc(d.id) + '<span class="alt" style="display:block;font-weight:500;font-size:.75rem">' + esc(d.text) + '</span></th>'; }).join('') + '</tr></thead><tbody>');
      ex.words.forEach(function (w, i) {
        h.push('<tr><td class="w">' + esc(w) + '</td>' + ex.docs.map(function (d, j) { return '<td><input type="number" min="0" step="1" inputmode="numeric" data-tf="' + i + ',' + j + '" value="' + ex.tfTable[i][j] + '" aria-label="' + esc(w + ' ' + d.id + ' TF') + '" style="width:4.2em"></td>'; }).join('') + '</tr>');
      });
      h.push('</tbody></table></div>');
    } else {
      h.push('<div class="docs-edit">');
      ex.docs.forEach(function (d, j) {
        h.push('<div class="doc"><b>' + esc(d.id) + '</b><input type="text" data-grp="' + j + '" value="' + esc(d.group) + '" aria-label="' + esc(d.id) + ' 묶음 이름" placeholder="묶음"><textarea data-doc="' + j + '" aria-label="' + esc(d.id) + ' 본문">' + esc(d.text) + '</textarea></div>');
      });
      h.push('</div><div class="row"><button type="button" class="btn ghost" data-act="add">글 한 편 더하기</button><button type="button" class="btn ghost" data-act="del">마지막 글 빼기</button></div>');
      h.push('<p class="ex-note">묶음 이름이 같은 글끼리 묶음 벡터를 만듭니다. 묶음은 두 개(예: 논문 · 뉴스)일 때 코사인을 계산합니다.</p>');
      h.push('<label class="control" for="p1-words"><b>살펴볼 단어</b> (쉼표나 줄바꿈으로 나눔, 첫 단어가 주제어. 비우면 띄어쓰기로 나눈 모든 낱말)</label>');
      h.push('<textarea id="p1-words" style="min-height:70px">' + esc(ex.words.join(', ')) + '</textarea>');
      if (!opts.noCount) {
        h.push('<div class="ctl-grid"><label>셈 방식<select id="p1-count">' + ['char', 'noun', 'prefix', 'space'].map(function (k) { return '<option value="' + k + '"' + (ex.count === k ? ' selected' : '') + '>' + COUNT_NAMES[k] + '</option>'; }).join('') + '</select></label></div>');
      }
    }
    el.innerHTML = h.join('');
    el.querySelectorAll('[data-tf]').forEach(function (inp) {
      inp.addEventListener('input', function () { var ij = inp.getAttribute('data-tf').split(','), v = Math.max(0, Math.round(Number(inp.value) || 0)); ex.tfTable[+ij[0]][+ij[1]] = v; onChange(); });
    });
    el.querySelectorAll('[data-doc]').forEach(function (ta) { ta.addEventListener('input', function () { ex.docs[+ta.getAttribute('data-doc')].text = ta.value; onChange(); }); });
    el.querySelectorAll('[data-grp]').forEach(function (inp) { inp.addEventListener('input', function () { ex.docs[+inp.getAttribute('data-grp')].group = inp.value.trim(); onChange(); }); });
    var wa = el.querySelector('#p1-words'); if (wa) wa.addEventListener('input', function () { ex.words = splitWords(wa.value); onChange(); });
    var cs = el.querySelector('#p1-count'); if (cs) cs.addEventListener('change', function () { ex.count = cs.value; onChange(); });
    el.querySelectorAll('[data-act]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.getAttribute('data-act') === 'add') { var g = ex.docs.length ? ex.docs[ex.docs.length - 1].group : ''; ex.docs.push({ id: 'D' + (ex.docs.length + 1), group: g, text: '' }); }
        else if (ex.docs.length > 1) ex.docs.pop();
        editor(el, ex, onChange, opts); onChange();
      });
    });
  }
  /* 예시 단추 + 설명 */
  function picker(el, noteEl, key, onPick, filter) {
    var list = P1EX.list.filter(filter || function () { return true; });
    Lab.examples(el, list, function (k) { showNote(noteEl, k); onPick(k); }, key);
    showNote(noteEl, key);
  }
  function showNote(noteEl, key) {
    if (typeof noteEl === 'string') noteEl = document.getElementById(noteEl);
    var ex = P1EX.get(key);
    noteEl.innerHTML = '<b>' + esc(ex.title) + '</b><br>' + esc(ex.note) + '<br><span class="made">교재 연결: ' + esc(ex.src) + '</span>';
  }
  // 순위 목록 HTML
  function rankHtml(list, d) {
    if (!list.length) return '<p class="made">값이 0보다 큰 단어가 없습니다.</p>';
    return '<ol class="rank-list">' + list.map(function (x) { return '<li>' + esc(x.word) + ' <span class="num">' + Lab.fmt(x.v, d === undefined ? 3 : d) + '</span></li>'; }).join('') + '</ol>';
  }
  function cosText(v) { return isNaN(v) ? '계산 불가' : Lab.fmt(v, 3); }
  window.P1UI = { editor: editor, picker: picker, model: model, countOf: countOf, splitWords: splitWords, parseSame: parseSame, rankHtml: rankHtml, cosText: cosText, COUNT_NAMES: COUNT_NAMES };
})();
