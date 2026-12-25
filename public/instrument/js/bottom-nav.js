/*
 * The bottom menu, in two styles to compare: "glass" (a floating Liquid
 * Glass pill) and "bar" (an iGaming tab bar, locked to the edge). A small
 * switch at the top right flips between them, or turns the menu off.
 *
 * Concept: one component, two skins. Tabs, links and "where am I" are the
 * same code; <html data-menu> picks the look in css/bottom-nav.css. So the
 * test compares two styles, not two builds.
 *
 * A plain blocking script at the top of <body>, not a module: the menu has
 * to be there at first paint, or it would blink on every page change.
 *
 * When one style wins: delete the other skin and everything marked TEST.
 */
(function () {
  const root = document.documentElement;
  const body = document.body;
  const base = new URL('../', document.currentScript.src);   // work/ pages sit one level down
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  /* The one list of tabs. The bar shares the width out between however many there are. */
  const icon = (d) => `<svg viewBox="0 0 20 20" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const tabs = [
    { id: 'home', label: 'Home', href: 'home.html', icon: '<path d="M3.25 8.75 10 3l6.75 5.75v8h-4.5V12h-4.5v4.75h-4.5z"/>' },
    { id: 'work', label: 'Work', href: 'home.html#work', icon: '<path d="M2.75 6.5h14.5v10H2.75zM7 6.5V4h6v2.5M2.75 11h14.5"/>' },
    { id: 'about', label: 'About', href: 'about.html', icon: '<circle cx="10" cy="6.75" r="3.5"/><path d="M3.5 17.25c.4-3.4 3-5.25 6.5-5.25s6.1 1.85 6.5 5.25"/>' },
    { id: 'skills', label: 'Skills', href: 'skills.html', icon: '<path d="M5.5 2.75h6l3 3v11.5h-9zM11.5 2.75v3h3M8 10h4.5M8 13h4.5"/>' },
    { id: 'resources', label: 'Resources', href: 'resources.html', icon: '<path d="M5.5 2.75h9v14.5L10 13.5l-4.5 3.75z"/>' },
  ];

  const nav = document.createElement('nav');
  nav.className = 'bottom-nav';
  nav.setAttribute('aria-label', 'Main menu');
  nav.style.setProperty('--tabs', tabs.length);
  nav.innerHTML = `<span class="bn-lens" aria-hidden="true"></span><ul class="bn-tabs">${tabs.map((t) => `
    <li><a class="bn-tab" href="${new URL(t.href, base).href}" data-tab="${t.id}" draggable="false">${icon(t.icon)}<span class="bn-label">${t.label}</span></a></li>`).join('')}</ul>`;
  const links = [...nav.querySelectorAll('a')];

  // --------------------------------------------------------- TEST: the switch
  const KEY = 'site.menuTest';
  const styles = { glass: 'Glass', bar: 'iGaming', off: 'Off' };
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch { /* private mode */ }
  const asked = new URLSearchParams(location.search).get('menu');   // ?menu=bar opens on one style
  const test = document.createElement('div');
  test.className = 'menu-test';
  test.setAttribute('role', 'group');
  test.setAttribute('aria-label', 'Menu style to test');
  test.innerHTML = Object.entries(styles).map(([id, label]) => `<button type="button" data-menu-style="${id}">${label}</button>`).join('');
  function setStyle(style) {
    root.dataset.menu = style;
    nav.classList.remove('is-small');
    try { localStorage.setItem(KEY, style); } catch { /* private mode */ }
    test.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.menuStyle === style)));
    refract();
  }
  test.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) setStyle(b.dataset.menuStyle);
  });

  // ------------------------------------------------------------- where am I
  const onHomePage = body.dataset.view === 'home';
  let current = -1;
  function here() {
    if (body.dataset.page) return body.dataset.page;
    if (body.dataset.view === 'case') return 'work';
    // Home and Work share a page: Work takes over once its heading passes the middle.
    const work = document.getElementById('work');
    return work && !work.closest('[hidden]') && work.getBoundingClientRect().top < innerHeight / 2 ? 'work' : 'home';
  }
  function mark() {
    const now = tabs.findIndex((t) => t.id === here());
    if (now === current) return;
    current = now;
    links.forEach((a, i) => {
      if (i === now) a.setAttribute('aria-current', onHomePage ? 'true' : 'page');
      else a.removeAttribute('aria-current');
    });
    nav.classList.toggle('no-current', now < 0);
    if (now >= 0) nav.style.setProperty('--at', now);
  }

  /* Home and Work on the home page itself: no reload. From a case study
     opened by the machine, the router does the trip back. */
  links.forEach((a) => a.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !onHomePage) return;
    const { tab } = a.dataset;
    if (tab !== 'home' && tab !== 'work') return;
    e.preventDefault();
    if (body.dataset.view !== 'home') { location.hash = tab; return; }   // #home and #work are both ids on the page
    const behavior = calm.matches ? 'auto' : 'smooth';
    if (tab === 'home') scrollTo({ top: 0, behavior });
    else {
      document.getElementById('work').scrollIntoView({ behavior });
      document.getElementById('work-title').focus({ preventScroll: true });
    }
  }));

  // ------------------------------------------------- glass: shrink on scroll
  let lastY = 0;
  let queued = false;
  function onScroll() {
    queued = false;
    mark();
    const y = Math.max(0, scrollY);
    const end = innerHeight + y >= root.scrollHeight - 40;
    if (y < 80 || end) nav.classList.remove('is-small');
    else if (Math.abs(y - lastY) < 8) return;
    else nav.classList.toggle('is-small', y > lastY);
    lastY = y;
  }
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });

  // -------------------------------------------- glass: drag the lens to a tab
  let from = null;
  let dragged = false;
  const at = (x) => {
    const r = nav.querySelector('.bn-tabs').getBoundingClientRect();
    return Math.min(tabs.length - 1, Math.max(0, ((x - r.left) / r.width) * tabs.length - 0.5));
  };
  nav.addEventListener('pointerdown', (e) => { if (root.dataset.menu === 'glass' && e.isPrimary && e.button === 0) from = e.clientX; });
  nav.addEventListener('pointermove', (e) => {
    if (from === null || !e.isPrimary) return;
    if (!dragged && Math.abs(e.clientX - from) < 8) return;
    if (!dragged) { dragged = true; nav.setPointerCapture(e.pointerId); nav.classList.add('is-dragging'); }
    nav.style.setProperty('--at', at(e.clientX).toFixed(3));
  });
  function drop(e) {
    if (from === null || !e.isPrimary) return;
    from = null;
    if (!dragged) return;
    const to = Math.round(at(e.clientX));
    nav.classList.remove('is-dragging');
    nav.style.setProperty('--at', e.type === 'pointerup' ? to : current);
    // After the click this press makes by itself, which is swallowed below.
    setTimeout(() => { dragged = false; if (e.type === 'pointerup' && to !== current) links[to].click(); });
  }
  nav.addEventListener('pointerup', drop);
  nav.addEventListener('pointercancel', drop);
  nav.addEventListener('click', (e) => { if (dragged) { e.preventDefault(); e.stopPropagation(); } }, true);

  /* ------------------------------------------------- glass: bend the light
     Concept: a displacement map. Each pixel of the map says "show what is
     this far away instead". It is flat in the middle and pushes inwards at
     the rim, which is what a thick glass edge does to what is behind it.
     Only Chromium can use an SVG filter as a backdrop; Safari and Firefox
     keep the frosted version in the CSS, which has the same shape and light. */
  const canBend = !!navigator.userAgentData?.brands?.some((b) => b.brand === 'Chromium');
  let bentFor = '';
  function refract() {
    if (!canBend || root.dataset.menu !== 'glass') return;
    const w = nav.offsetWidth, h = nav.offsetHeight;
    if (!w || bentFor === `${w}x${h}`) return;
    bentFor = `${w}x${h}`;
    const RIM = 20;   // px of bent edge
    const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(w, h);
    const r = h / 2;
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        // Distance to the pill's spine gives both the depth and the direction.
        const dx = x + 0.5 - Math.min(w - r, Math.max(r, x + 0.5)), dy = y + 0.5 - r;
        const d = Math.hypot(dx, dy) || 1;
        const push = Math.min(1, Math.max(0, (d - (r - RIM)) / RIM)) ** 2;
        const i = (y * w + x) * 4;
        img.data[i] = 128 - (dx / d) * push * 127;
        img.data[i + 1] = 128 - (dy / d) * push * 127;
        img.data[i + 2] = 128;
        img.data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    let svg = document.getElementById('bn-optics');
    if (!svg) {
      nav.insertAdjacentHTML('afterend', '<svg id="bn-optics" width="0" height="0" aria-hidden="true"></svg>');
      svg = document.getElementById('bn-optics');
    }
    svg.innerHTML = `<filter id="bn-bend" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
      <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="soft"/>
      <feImage href="${c.toDataURL()}" x="0" y="0" width="${w}" height="${h}" result="map" preserveAspectRatio="none"/>
      <feDisplacementMap in="soft" in2="map" scale="44" xChannelSelector="R" yChannelSelector="G"/>
      <feColorMatrix type="saturate" values="1.6"/>
    </filter>`;
    nav.classList.add('can-bend');
  }

  // -------------------------------------------------------------------- boot
  document.currentScript.after(nav, test);
  setStyle(asked in styles ? asked : saved in styles ? saved : 'glass');
  mark();
  new ResizeObserver(refract).observe(nav);
  addEventListener('DOMContentLoaded', mark);
  addEventListener('load', onScroll);
  if (onHomePage) {
    new MutationObserver(() => {
      if (body.dataset.view === 'home' && location.hash === '#home') scrollTo(0, 0);   // the tab means the very top
      mark();
    }).observe(body, { attributeFilter: ['data-view'] });
  }
})();
