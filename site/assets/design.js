// The design switcher and the films. Loaded in <head> without defer, so the saved design is set before the page
// paints (no flash). No cookies; the choice stays in this browser's localStorage, and the page works without it.
(function () {
  var DESIGNS = { night: 'Night', river: 'River', dawn: 'Dawn', scripts: 'Scripts', atlas: 'Atlas' };
  var KEY = 'ssc-design';
  var root = document.documentElement;
  function saved() { try { var v = localStorage.getItem(KEY); return DESIGNS[v] ? v : null; } catch (e) { return null; } }
  function apply(v) {
    if (!DESIGNS[v]) v = 'night';
    root.setAttribute('data-design', v);
    var name = document.querySelector('[data-design-name]'); if (name) name.textContent = DESIGNS[v];
    var r = document.querySelector('input[name="design"][value="' + v + '"]'); if (r) r.checked = true;
    document.dispatchEvent(new CustomEvent('designchange', { detail: v }));
  }
  var start = saved(); if (start) root.setAttribute('data-design', start);
  root.classList.add('js');

  function fmt(s) { s = Math.round(s); return Math.floor(s / 60) + ' min ' + (s % 60) + ' s'; }
  function films() {
    // A film whose file has not arrived yet carries its paths as data attributes. If the file answers, it becomes a
    // normal video; if not, the "coming soon" panel stays (and is all a reader without JavaScript sees).
    Array.prototype.forEach.call(document.querySelectorAll('video[data-src]'), function (v) {
      fetch(v.getAttribute('data-src'), { method: 'HEAD' }).then(function (r) {
        if (!r.ok) return;
        var s = document.createElement('source'); s.src = v.getAttribute('data-src'); s.type = 'video/mp4'; v.appendChild(s);
        var t = document.createElement('track'); t.kind = 'captions'; t.srclang = 'en'; t.label = 'English'; t.default = true; t.src = v.getAttribute('data-track'); v.appendChild(t);
        fetch(v.getAttribute('data-poster'), { method: 'HEAD' }).then(function (p) { if (p.ok) v.poster = v.getAttribute('data-poster'); }).catch(function () {});
        v.hidden = false; v.load();
        var soon = v.parentNode.querySelector('[data-soon]'); if (soon) soon.hidden = true;
      }).catch(function () {});
    });
    // The length under each film, from the file itself once its metadata loads.
    Array.prototype.forEach.call(document.querySelectorAll('video[data-duration-for]'), function (v) {
      function put() { var fig = v.closest('figure'); var d = fig && fig.querySelector('[data-duration]'); if (d && isFinite(v.duration) && v.duration > 0) d.textContent = fmt(v.duration); }
      if (v.readyState >= 1) put(); else v.addEventListener('loadedmetadata', put);
    });
  }
  function switcher() {
    var box = document.querySelector('[data-design-switch]'); if (!box) return;
    box.hidden = false;
    var det = box.querySelector('details');
    apply(root.getAttribute('data-design'));
    box.addEventListener('change', function (e) {
      if (e.target.name !== 'design') return;
      apply(e.target.value);
      try { localStorage.setItem(KEY, e.target.value); } catch (err) { /* private window: the choice lasts this page only */ }
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && det.open) { det.open = false; det.querySelector('summary').focus(); } });
    document.addEventListener('click', function (e) { if (det.open && !box.contains(e.target)) det.open = false; });
  }
  document.addEventListener('DOMContentLoaded', function () { switcher(); films(); });
})();
