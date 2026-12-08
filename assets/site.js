(function () {
  var root = document.documentElement;
  var toggle = document.querySelector('.theme-toggle');
  var backTop = document.querySelector('.back-top');

  function applyTheme(theme) {
    root.dataset.theme = theme;
    try { localStorage.setItem('site-theme', theme); } catch (e) {}
    if (toggle) {
      toggle.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      toggle.textContent = theme === 'dark' ? '◐' : '◑';
    }
  }

  var saved = null;
  try { saved = localStorage.getItem('site-theme'); } catch (e) {}
  var systemDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(saved || (systemDark ? 'dark' : 'light'));

  if (toggle) {
    toggle.addEventListener('click', function () {
      applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
    });
  }

  if (backTop) {
    function onScroll() {
      backTop.classList.toggle('show', window.scrollY > 320);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    backTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
})();
