// Privacy-friendly page counts (GoatCounter: no cookies, so no consent banner).
// Only the live domain is counted, never local or Firebase preview builds.
// To change accounts, edit GOATCOUNTER_CODE (the part before .goatcounter.com).
(() => {
  const GOATCOUNTER_CODE = 'nicolascl';
  if (!GOATCOUNTER_CODE || !['nicolascl.dev', 'www.nicolascl.dev'].includes(location.hostname)) return;
  const counter = document.createElement('script');
  counter.async = true;
  counter.dataset.goatcounter = `https://${GOATCOUNTER_CODE}.goatcounter.com/count`;
  counter.src = 'https://gc.zgo.at/count.js';
  document.head.append(counter);
  // Click events show up in GoatCounter as paths named below, e.g. "outbound/linkedin.com".
  // The page the click came from goes in the event title.
  const eventName = link => {
    const href = link.getAttribute('href') || '';
    if (href.startsWith('mailto:')) return href.startsWith('mailto:?') ? 'share/email' : 'contact/email';
    let url;
    try { url = new URL(href, location.href); } catch { return null; }
    if (url.hostname !== location.hostname) {
      const host = url.hostname.replace(/^www\./, '');
      if (/share|intent/.test(url.pathname)) return `share/${host}`;
      return `outbound/${host}`;
    }
    if (url.pathname.endsWith('/feed.xml')) return 'subscribe/rss';
    if (url.hash === '#workflow-demo') return 'cta/workflow-demo';
    return null;
  };
  document.addEventListener('click', event => {
    const link = event.target.closest && event.target.closest('a[href]');
    const name = link && eventName(link);
    if (!name || !window.goatcounter || typeof window.goatcounter.count !== 'function') return;
    window.goatcounter.count({ path: name, title: `from ${location.pathname}`, event: true });
  });
})();
// Shared progressive enhancements for every page.
(() => {
  const root = document.documentElement;
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let savedTheme = null;
  try { savedTheme = localStorage.getItem('homepage-theme'); } catch {}
  if (!['light', 'dark'].includes(savedTheme)) savedTheme = null;
  const header = document.querySelector('header');
  if (!header) return;
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'theme-toggle';
  header.append(toggle);
  function applyTheme(theme) {
    root.dataset.theme = theme;
    toggle.textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
    toggle.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`);
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.content = theme === 'dark' ? '#18161d' : '#f8f7fa';
  }
  applyTheme(savedTheme || (systemTheme.matches ? 'dark' : 'light'));
  toggle.addEventListener('click', () => {
    savedTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(savedTheme);
    try { localStorage.setItem('homepage-theme', savedTheme); } catch {}
  });
  systemTheme.addEventListener('change', event => {
    if (!savedTheme) applyTheme(event.matches ? 'dark' : 'light');
  });
  const topButton = document.createElement('button');
  topButton.type = 'button';
  topButton.className = 'back-to-top';
  topButton.textContent = 'Back to top ↑';
  topButton.hidden = true;
  document.body.append(topButton);
  const updateTopButton = () => { topButton.hidden = window.scrollY < 500; };
  window.addEventListener('scroll', updateTopButton, { passive: true });
  updateTopButton();
  topButton.addEventListener('click', () => {
    toggle.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  });
})();
// Motion pass: reveal sections/cards on scroll and shrink the sticky header.
// Skipped entirely for reduced-motion visitors; content is visible by default
// and only hidden once this script confirms it can reveal it again.
(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('js-motion');
  const targets = document.querySelectorAll('.section, .work-card, .project-card, footer');
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  targets.forEach((el, i) => {
    el.classList.add('reveal');
    const siblings = el.parentElement ? [...el.parentElement.children].filter(c => c.classList && (c.classList.contains('work-card') || c.querySelector(':scope > .work-card'))) : [];
    const index = siblings.indexOf(el);
    if (index > 0) el.style.transitionDelay = `${Math.min(index, 3) * 90}ms`;
    observer.observe(el);
  });
  const header = document.querySelector('header');
  if (header) {
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
})();
