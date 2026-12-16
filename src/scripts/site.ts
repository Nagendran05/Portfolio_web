// Site behaviour: name intro, light/dark mode, mobile menu, project filters,
// copy buttons and the scroll progress bar. Runs once; Astro's ClientRouter
// keeps it alive between pages, so listeners are attached to the document.

const root = document.documentElement;

function setTheme(t: 'light' | 'dark', save: boolean) {
  root.classList.remove('light', 'dark');
  root.classList.add(t);
  if (save) {
    try { localStorage.setItem('np-theme', t); } catch (e) { /* storage blocked */ }
  }
  syncThemeLabel();
}

function syncThemeLabel() {
  const btn = document.getElementById('theme');
  if (btn) btn.setAttribute('aria-label', root.classList.contains('dark') ? 'Switch to light mode' : 'Switch to dark mode');
}

function startIntro() {
  if (root.classList.contains('done')) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finish = () => {
    root.classList.add('reveal', 'done');
    try { sessionStorage.setItem('np-intro', '1'); } catch (e) { /* storage blocked */ }
  };
  let doneTimer = window.setTimeout(finish, reduce ? 0 : 3400);
  const revealTimer = window.setTimeout(() => root.classList.add('reveal'), reduce ? 0 : 2550);
  const skip = () => {
    if (root.classList.contains('done') || root.classList.contains('skip')) return;
    clearTimeout(doneTimer); clearTimeout(revealTimer);
    root.classList.add('skip', 'reveal');
    doneTimer = window.setTimeout(finish, 500);
  };
  document.getElementById('intro')?.addEventListener('click', skip);
  addEventListener('keydown', (e) => { if (['Escape', 'Enter', ' '].includes(e.key)) skip(); }, { once: true });
}

function closeMenu() {
  const menu = document.getElementById('menu');
  const burger = document.getElementById('burger');
  menu?.classList.remove('open');
  burger?.setAttribute('aria-expanded', 'false');
  burger?.setAttribute('aria-label', 'Open menu');
}

function progress() {
  const bar = document.getElementById('progress');
  if (!bar) return;
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
}

export function initSite() {
  startIntro();
  syncThemeLabel();

  document.addEventListener('click', async (e) => {
    const t = e.target as HTMLElement;

    // light / dark toggle
    if (t.closest('#theme')) {
      setTheme(root.classList.contains('dark') ? 'light' : 'dark', true);
      return;
    }

    // mobile menu
    const burger = t.closest('#burger');
    const menu = document.getElementById('menu');
    if (burger && menu) {
      const open = !menu.classList.contains('open');
      menu.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      return;
    }
    if (menu && !menu.contains(t)) closeMenu();

    // project filters
    const f = t.closest<HTMLButtonElement>('.f');
    if (f) {
      const key = f.dataset.f ?? 'all';
      document.querySelectorAll<HTMLButtonElement>('.f').forEach((b) => {
        b.classList.toggle('on', b === f);
        b.setAttribute('aria-pressed', String(b === f));
      });
      document.querySelectorAll<HTMLElement>('.proj').forEach((p) => {
        const hit = key === 'all' || (p.dataset.cat ?? '').split(' ').includes(key);
        p.classList.toggle('hide', !hit);
        p.classList.remove('show');
        if (hit) { void p.offsetWidth; p.classList.add('show'); }
      });
      return;
    }

    // copy contact details
    const c = t.closest<HTMLButtonElement>('.copy');
    if (c) {
      const v = c.dataset.copy ?? '';
      const note = document.getElementById('copied');
      try {
        await navigator.clipboard.writeText(v);
        if (note) note.textContent = `Copied ${v}`;
      } catch (err) {
        if (note) note.textContent = `Couldn't copy here. It's ${v}`;
      }
      c.textContent = 'Copied';
      setTimeout(() => { c.textContent = 'Copy'; }, 1800);
    }
  });

  addEventListener('scroll', progress, { passive: true });
  addEventListener('resize', progress);
  document.addEventListener('astro:page-load', () => { closeMenu(); syncThemeLabel(); progress(); });
}
