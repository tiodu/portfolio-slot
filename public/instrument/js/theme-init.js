/* Runs before first paint (a plain blocking script in <head>), so a dark
   page never flashes light. Order of truth: the reader's saved choice,
   then the system setting. The toggle lives in js/icon-bar.js. */
(function () {
  var saved = null;
  try { saved = localStorage.getItem('site.theme'); } catch (e) { /* private mode */ }
  var dark = saved ? saved === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
})();
