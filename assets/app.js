(function () {
  'use strict';

  /* ---------- copy buttons (detail pages) ---------- */
  function copyText(text, btn) {
    function ok() {
      btn.textContent = 'Copied';
      btn.classList.add('done');
      setTimeout(function () { btn.textContent = 'Copy'; btn.classList.remove('done'); }, 1600);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(ok, fallback);
    } else { fallback(); }
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); ok(); } catch (e) { btn.textContent = 'Press Ctrl+C'; }
      document.body.removeChild(ta);
    }
  }
  var wraps = document.querySelectorAll('.cmdwrap');
  for (var i = 0; i < wraps.length; i++) {
    (function (wrap) {
      var bar = wrap.querySelector('.cmdbar');
      var pre = wrap.querySelector('pre.cmd');
      if (!bar || !pre) { return; }
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'copy';
      btn.textContent = 'Copy';
      btn.addEventListener('click', function () { copyText(pre.querySelector('code').textContent, btn); });
      bar.appendChild(btn);
    })(wraps[i]);
  }

  /* ---------- search (index page) ---------- */
  var input = document.getElementById('q');
  if (!input) { return; }

  var list = document.getElementById('results');
  var rows = Array.prototype.slice.call(list.querySelectorAll('li'));
  var countEl = document.getElementById('count');
  var emptyEl = document.getElementById('empty');
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
  var total = rows.length;
  var product = 'all';

  var STOP = {};
  ('the a an to with of is at on in and or for from by it this that you your ' +
   'was were has have be been do does did how what when where which ' +
   'error errors failed failure status connection unable cannot can not').split(' ').forEach(function (w) { STOP[w] = 1; });

  function tokens(q) {
    var raw = q.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    if (!raw) { return []; }
    var parts = raw.split(' ');
    var out = [];
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      if (!p || STOP[p]) { continue; }
      out.push(p);
    }
    return out;
  }

  function scoreRow(row, toks) {
    if (!toks.length) { return 1; }
    var code = row.getAttribute('data-code') || '';
    var title = row.getAttribute('data-title') || '';
    var hay = row.getAttribute('data-hay') || '';
    var s = 0, hit = 0;
    for (var i = 0; i < toks.length; i++) {
      var t = toks[i], got = 0;
      if (code.indexOf(t) !== -1) { got = 6; }
      else if (title.indexOf(t) !== -1) { got = 3; }
      else if (hay.indexOf(t) !== -1) { got = 1; }
      if (got) { s += got; hit++; }
    }
    return hit === 0 ? 0 : s + (hit === toks.length ? 2 : 0);
  }

  function render() {
    var toks = tokens(input.value);
    var scored = [];
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      var rp = row.getAttribute('data-product');
      var passesProduct = (product === 'all' || rp === product);
      var sc = passesProduct ? scoreRow(row, toks) : 0;
      if (sc > 0) { scored.push({ row: row, s: sc, i: i }); }
      else { row.hidden = true; row.style.display = 'none'; }
    }
    scored.sort(function (a, b) { return b.s - a.s || a.i - b.i; });
    var frag = document.createDocumentFragment();
    for (var j = 0; j < scored.length; j++) {
      var r = scored[j].row;
      r.hidden = false;
      r.style.display = '';
      frag.appendChild(r);
    }
    list.appendChild(frag);

    var n = scored.length;
    countEl.textContent = (toks.length || product !== 'all')
      ? n + ' of ' + total + ' codes'
      : total + ' codes';
    emptyEl.hidden = n !== 0;
  }

  function setProduct(p) {
    product = p;
    for (var i = 0; i < chips.length; i++) {
      chips[i].setAttribute('aria-pressed', chips[i].getAttribute('data-product') === p ? 'true' : 'false');
    }
    render();
  }

  input.addEventListener('input', render);
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { input.value = ''; render(); }
    if (e.key === 'Enter') {
      var first = list.querySelector('li:not([hidden]) a.hit');
      if (first) { window.location.href = first.getAttribute('href'); }
    }
    if (e.key === 'ArrowDown') {
      var f = list.querySelector('li:not([hidden]) a.hit');
      if (f) { e.preventDefault(); f.focus(); }
    }
  });
  for (var c = 0; c < chips.length; c++) {
    (function (chip) {
      chip.addEventListener('click', function () { setProduct(chip.getAttribute('data-product')); });
    })(chips[c]);
  }
  document.addEventListener('keydown', function (e) {
    var tag = (e.target.tagName || '').toLowerCase();
    var typing = tag === 'input' || tag === 'textarea';
    if (!typing && (e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k'))) {
      e.preventDefault();
      input.focus();
      input.select();
    }
  });

  var q = new URLSearchParams(window.location.search).get('q');
  if (q) { input.value = q; }
  render();
})();
