/* runs before the page is drawn, so nobody sees a flash of the wrong colours */
(() => { let t; try { t = localStorage.getItem('hlb-theme'); } catch {}
  if (t !== 'dark' && t !== 'light') t = matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light';
  document.documentElement.dataset.theme = t;
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = t === 'dark' ? '#090d17' : '#141b2d'; })();
