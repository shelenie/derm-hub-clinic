// Дві версії сторінки послуг для погодження: з фото і без (?view=plain). Після вибору файл, кнопки .sp-view і зайву версію прибрати
(() => {
  const root = document.documentElement;
  const set = v => { root.dataset.view = v; document.querySelectorAll('.sp-view button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); };
  const start = new URLSearchParams(location.search).get('view') === 'plain' ? 'plain' : 'photo';
  set(start);
  addEventListener('DOMContentLoaded', () => {
    set(start);
    document.querySelector('.sp-view').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || b.dataset.v === root.dataset.view) return;
      // лишаємося на тому самому напрямку, хоч висота сторінки й змінилась
      const at = [...document.querySelectorAll('.sp-dir')].filter(s => s.getBoundingClientRect().top < innerHeight / 2).pop(), y = at && at.getBoundingClientRect().top;
      set(b.dataset.v);
      if (at) scrollBy({ top: at.getBoundingClientRect().top - y, behavior: 'instant' });
      const u = new URL(location.href); if (b.dataset.v === 'plain') u.searchParams.set('view', 'plain'); else u.searchParams.delete('view');
      history.replaceState(history.state, '', u);
    });
  });
})();
