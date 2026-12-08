(function () {
  var root = document.documentElement;
  var valid = function (v) { return v === 'system' || v === 'light' || v === 'dark'; };
  var mode = valid(root.dataset.themeDefault) ? root.dataset.themeDefault : 'system';
  try { var saved = localStorage.getItem('portfolio:theme'); if (valid(saved)) mode = saved; } catch (_) {}
  root.dataset.themeMode = mode;
  root.dataset.theme = mode === 'system' ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : mode;
})();
