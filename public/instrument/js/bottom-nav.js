/*
 * The menu, on every page. Phones and tablets: a floating pill of Liquid
 * Glass at the bottom. From 900px: a row of words top right, beside the name.
 * Both come from one list of tabs, and css/bottom-nav.css shows one of them.
 *
 * Concept: progressive enhancement. The page's own links sit in the icon
 * bar. This script adds the menu and marks <html data-menu>, and only then
 * does css/bottom-nav.css hide the links it replaces.
 *
 * A plain blocking script at the top of <body>, not a module: the menu has
 * to be there at first paint, or it would blink on every page change.
 */
(function () {
  const root = document.documentElement;
  const body = document.body;
  const base = new URL('../', document.currentScript.src);   // work/ pages sit one level down
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  /* The one list of tabs. The pill shares its width out between however many there are. */
  const icon = (d) => `<svg viewBox="0 0 20 20" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const tabs = [
    { id: 'home', label: 'Home', href: 'home.html', icon: '<path d="M3.25 8.75 10 3l6.75 5.75v8h-4.5V12h-4.5v4.75h-4.5z"/>' },
    { id: 'work', label: 'Work', href: 'home.html#work', icon: '<path d="M2.75 6.5h14.5v10H2.75zM7 6.5V4h6v2.5M2.75 11h14.5"/>' },
    { id: 'about', label: 'About', href: 'about.html', icon: '<circle cx="10" cy="6.75" r="3.5"/><path d="M3.5 17.25c.4-3.4 3-5.25 6.5-5.25s6.1 1.85 6.5 5.25"/>' },
    { id: 'skills', label: 'Skills', href: 'skills.html', icon: '<path d="M5.5 2.75h6l3 3v11.5h-9zM11.5 2.75v3h3M8 10h4.5M8 13h4.5"/>' },
    { id: 'resources', label: 'Links', href: 'resources.html', icon: '<path d="M5.5 2.75h9v14.5L10 13.5l-4.5 3.75z"/>' },
  ];

  /* A piece of glass is three layers behind the content: the body, its thick
     edge and the light on the rim. They are siblings, not parent and child:
     a backdrop filter only sees what lies under its own parent's layer. */
  const glass = '<span class="glass"></span><span class="glass-edge"></span><span class="glass-light"></span>';
  const nav = document.createElement('nav');
  nav.className = 'bottom-nav';
  nav.setAttribute('aria-label', 'Main menu');
  nav.style.setProperty('--tabs', tabs.length);
  const face = (t) => `${icon(t.icon)}<span class="bn-label">${t.label}</span>`;
  nav.innerHTML = `${glass}
    <ul class="bn-tabs">${tabs.map((t) => `<li><a class="bn-tab" href="${new URL(t.href, base).href}" data-tab="${t.id}" draggable="false">${face(t)}</a></li>`).join('')}</ul>
    <span class="bn-lens" aria-hidden="true"><span class="bn-lens-rest"></span><span class="bn-lens-glass"></span><span class="bn-lens-view"><span class="bn-copy">${tabs.map((t) => `<span class="bn-tab">${face(t)}</span>`).join('')}</span></span><span class="bn-lens-light"></span></span>`;
  const list = nav.querySelector('.bn-tabs');
  const links = [...nav.querySelectorAll('a')];

  /* The dark and light switch, cut from the same glass. js/icon-bar.js does the change. */
  const theme = document.createElement('button');
  theme.type = 'button';
  theme.className = 'theme-glass';
  theme.dataset.themeToggle = '';
  theme.setAttribute('aria-label', 'Dark mode');
  theme.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
  const faces = `
    <svg class="i-moon" viewBox="0 0 20 20" width="22" height="22" aria-hidden="true"><path d="M16 12.2A6.5 6.5 0 0 1 7.8 4a6.5 6.5 0 1 0 8.2 8.2Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>
    <svg class="i-sun" viewBox="0 0 20 20" width="22" height="22" aria-hidden="true"><circle cx="10" cy="10" r="3.25" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10 2.5v1.75M10 15.75v1.75M2.5 10h1.75M15.75 10h1.75M4.7 4.7l1.25 1.25M14.05 14.05l1.25 1.25M4.7 15.3l1.25-1.25M14.05 5.95l1.25-1.25" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`;
  theme.innerHTML = glass + faces;

  /* The desktop row. Home is an icon, and only there once the row floats:
     at the top of the page your name, right beside it, is the way home. */
  const top = document.createElement('nav');
  top.className = 'top-nav';
  top.setAttribute('aria-label', 'Main menu');
  const word = (t) => `<li><a class="tn-link${t.id === 'home' ? ' tn-home' : ''}" href="${new URL(t.href, base).href}" data-tab="${t.id}"${t.id === 'home' ? ` aria-label="${t.label}"` : ''}>${t.id === 'home' ? icon(t.icon) : t.label}</a></li>`;
  top.innerHTML = `<div class="tn-pill">${glass}<ul class="tn-links">${tabs.map(word).join('')}</ul>
    <button type="button" class="tn-theme" data-theme-toggle aria-label="Dark mode" aria-pressed="${root.dataset.theme === 'dark'}">${faces}</button></div>`;
  const pill = top.querySelector('.tn-pill');
  const words = [...top.querySelectorAll('a')];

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
    [links, words].forEach((set) => set.forEach((a, i) => {
      if (i === now) a.setAttribute('aria-current', onHomePage ? 'true' : 'page');
      else a.removeAttribute('aria-current');
    }));
    if (now >= 0 && !held) aim(now);
  }

  /* Home and Work on the home page itself: no reload. From a case study
     opened by the machine, the router does the trip back. */
  [...links, ...words].forEach((a) => a.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !onHomePage) return;
    const { tab } = a.dataset;
    if (tab !== 'home' && tab !== 'work') return;
    e.preventDefault();
    keepUntil = performance.now() + 2500;      // the scroll to come is the menu's own: the row stays
    if (body.dataset.view !== 'home') { location.hash = tab; return; }   // #home and #work are both ids on the page
    const behavior = calm.matches ? 'auto' : 'smooth';
    if (tab === 'home') scrollTo({ top: 0, behavior });
    else {
      document.getElementById('work').scrollIntoView({ behavior });
      document.getElementById('work-title').focus({ preventScroll: true });
    }
  }));

  /* ----------------------------------------------- the desktop row on scroll
     Concept: position: sticky. The row starts level with the name and sticks
     near the top edge, so the browser does the moving. The script only says
     whether it is stuck (then it gets its glass) and which way you are going:
     down to read, it leaves; up to look for something, it is back. */
  const TURN = 8;                      // px in one direction before it counts
  let keepUntil = 0;
  let turned = 0;
  function float(by) {
    const stuck = scrollY > 0 && top.getBoundingClientRect().top <= parseFloat(getComputedStyle(top).top) + 0.5;
    top.toggleAttribute('data-floating', stuck);
    turned = Math.sign(by) === Math.sign(turned) ? turned + by : by;
    if (!stuck || turned < -TURN) top.removeAttribute('data-away');
    else if (turned > TURN && performance.now() > keepUntil && !pill.matches(':hover')) top.setAttribute('data-away', '');
  }

  /* ------------------------------------------------------ shrink on scroll
     Concept: scroll-linked, not scroll-triggered. The size is a number from
     0 (full) to 1 (small) that the scroll moves a little at a time, so a
     nudge changes it a nudge. Once the page rests it goes to the nearest end.
     A spring with no bounce smooths the steps, and pill, labels and round
     button all read the same number (--small). */
  const TRAVEL = 160;                  // px of scroll from one size to the other
  const EASE = { k: 170, c: 26 };      // critically damped: never goes past
  let lastY = null;
  let queued = false;
  let want = 0, small = 0, vsmall = 0;
  let sizing = 0, sizedAt = 0, restTimer = 0;
  let near = false;                    // a mouse on the pill, or keyboard focus in it, keeps it full size
  function size(now) {
    let left = Math.min(0.05, (now - sizedAt) / 1000);
    sizedAt = now;
    const goal = near || held ? 0 : want;
    for (; left > 0; left -= 1 / 240) {
      const dt = Math.min(left, 1 / 240);
      vsmall += (EASE.k * (goal - small) - EASE.c * vsmall) * dt; small += vsmall * dt;
    }
    const still = Math.abs(goal - small) < 0.001 && Math.abs(vsmall) < 0.01;
    if (still) { small = goal; vsmall = 0; }
    sizing = still ? 0 : requestAnimationFrame(size);
    for (const el of [nav, theme]) el.style.setProperty('--small', small.toFixed(4));
  }
  function resize() { if (!sizing && !calm.matches) { sizedAt = performance.now(); sizing = requestAnimationFrame(size); } }
  function onScroll() {
    queued = false;
    mark();
    const end = Math.max(0, root.scrollHeight - innerHeight);
    const y = Math.min(end, Math.max(0, scrollY));     // iOS bounces past both ends: that is not reading
    root.style.setProperty('--light', `${(135 + y * 0.12) % 360}deg`);   // the light slides round the rim as the page moves
    const by = y - (lastY ?? y);
    lastY = y;
    float(by);
    if (!by) return;
    want = Math.min(1, Math.max(0, want + by / TRAVEL));
    // Full size again by the time you reach the top or the foot.
    want = Math.min(want, (by < 0 ? y : end - y) / TRAVEL);
    resize();
    clearTimeout(restTimer);
    restTimer = setTimeout(() => { want = Math.round(want); resize(); }, 160);
  }
  const stay = (on) => { near = on; resize(); };
  nav.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') stay(true); });
  nav.addEventListener('pointerleave', () => stay(false));
  nav.addEventListener('focusin', () => stay(nav.matches(':has(:focus-visible)')));
  nav.addEventListener('focusout', () => stay(false));
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });

  /* ------------------------------------------------------------- the lens
     Concept: springs. The lens has a position and a speed, and every frame
     a spring pulls it towards a target: the tab you are on, or your finger.
     Nothing is a fixed-length animation, so you can grab it mid-flight, and
     its stretch is simply how fast it is going.

     It carries its own copy of the tabs, magnified, and cuts the same shape
     out of the real ones, so what you see through it is always lined up. */
  const lens = nav.querySelector('.bn-lens');
  const copy = nav.querySelector('.bn-copy');
  const FOLLOW = { k: 900, c: 46 };    // on the finger: tight
  const SETTLE = { k: 300, c: 21 };    // let go: overshoots a little, then rests
  const LIFT = { k: 420, c: 26 };
  const PAD = 4;
  let held = false;
  let target = 0, x = 0, vx = 0;       // px, the middle of the lens along the tabs
  let lift = 0, vlift = 0;             // 0 resting, 1 lifted off the pill
  let lean = 0, over = 0;              // how far the finger has gone past the last tab
  let W = 0, H = 0, tab = 0;
  let frame = 0, then = 0;

  const middle = (i) => (i + 0.5) * tab;
  function measure() {
    W = list.offsetWidth; H = list.offsetHeight; tab = W / tabs.length;
    if (!held) { target = x = middle(Math.max(0, aimed)); vx = 0; }
    draw();
  }
  let aimed = 0;
  function aim(i) {
    aimed = i;
    target = middle(i);
    if (calm.matches || !W) { x = target; vx = 0; draw(); } else wake();
  }
  function draw() {
    const rush = Math.min(0.3, Math.abs(vx) / 3200);
    const w = tab * (1 + 0.14 * lift) * (1 + rush);
    const h = H * (1 + 0.34 * lift) * (1 - rush * 0.5);
    const zoom = 1 + 0.15 * lift;
    const left = x - w / 2, top = (H - h) / 2, r = h / 2;
    lens.style.width = `${w.toFixed(2)}px`;
    lens.style.height = `${h.toFixed(2)}px`;
    lens.style.transform = `translate(${(left + PAD).toFixed(2)}px, ${(top + PAD).toFixed(2)}px)`;
    lens.style.setProperty('--lift', Math.max(0, Math.min(1, lift)).toFixed(3));
    copy.style.width = `${W}px`;
    copy.style.height = `${H}px`;
    copy.style.transform = `translate(${(w / 2 - x * zoom).toFixed(2)}px, ${(h / 2 - (H / 2) * zoom).toFixed(2)}px) scale(${zoom.toFixed(4)})`;
    nav.style.setProperty('--lean', `${lean.toFixed(2)}px`);
    nav.style.setProperty('--press', Math.max(0, lift).toFixed(3));
    // A page with no tab of its own (an article): no lens until you press.
    const away = current < 0;
    lens.style.opacity = away ? Math.max(0, Math.min(1, lift * 2)) : '';
    if (away && lift < 0.01) { list.style.clipPath = 'none'; return; }
    // The hole: everything, minus a pill where the lens is.
    const R = Math.min(r, w / 2), n = (v) => v.toFixed(2);
    list.style.clipPath = `path(evenodd, "M-20 -20H${n(W + 20)}V${n(H + 20)}H-20Z M${n(left + R)} ${n(top)}H${n(left + w - R)}A${n(R)} ${n(r)} 0 0 1 ${n(left + w - R)} ${n(top + h)}H${n(left + R)}A${n(R)} ${n(r)} 0 0 1 ${n(left + R)} ${n(top)}Z")`;
  }
  function step(now) {
    let left = Math.min(0.05, (now - then) / 1000);
    then = now;
    const pull = held ? FOLLOW : SETTLE;
    for (; left > 0; left -= 1 / 240) {
      const dt = Math.min(left, 1 / 240);
      vx += (pull.k * (target - x) - pull.c * vx) * dt; x += vx * dt;
      vlift += (LIFT.k * ((held ? 1 : 0) - lift) - LIFT.c * vlift) * dt; lift += vlift * dt;
      lean += (over - lean) * Math.min(1, 18 * dt);
    }
    const still = !held && Math.abs(target - x) < 0.1 && Math.abs(vx) < 2 && Math.abs(lift) < 0.002 && Math.abs(vlift) < 0.02 && Math.abs(lean) < 0.05;
    if (still) { x = target; vx = lift = vlift = lean = 0; frame = 0; } else frame = requestAnimationFrame(step);
    draw();
  }
  function wake() { if (!frame) { then = performance.now(); frame = requestAnimationFrame(step); } }

  // ------------------------------------------------------------ press and drag
  let press = null;
  let letGoAt = -1000;
  const plain = (e) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey);
  function track(e) {
    const r = list.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    const min = middle(0), max = middle(tabs.length - 1);
    target = Math.min(max, Math.max(min, px));
    // Past the ends the whole pill gives a little, like something on elastic.
    const past = px < 0 ? px : px > W ? px - W : 0;
    over = calm.matches ? 0 : 9 * Math.tanh(past / 70);
    press.away = e.clientY < r.top - 90;       // dragged off upwards: changed your mind
    press.moved ||= Math.abs(e.clientX - press.x) > 8;
    if (press.away) target = middle(Math.max(0, current));
  }
  function grab(e) {
    if (!e.isPrimary || e.button !== 0 || !plain(e)) return;
    press = { x: e.clientX, moved: false, away: false };
    held = true;
    resize();
    nav.setPointerCapture(e.pointerId);
    track(e);
    if (current < 0) x = target;
    if (calm.matches) { x = target; draw(); } else wake();
  }
  nav.addEventListener('pointerdown', grab);
  /* While one page fades into the next, or the light changes, the browser
     holds the page still and gives every tap to <html>. A quick second tap
     on the glass would be lost, so it is picked up here and the fade ends. */
  let fading = null;
  addEventListener('pagereveal', (e) => { fading = e.viewTransition; });
  addEventListener('pointerdown', (e) => {
    if (e.target !== root) return;
    const on = (el) => { const r = el.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; };
    const mine = on(nav), hit = [theme, ...top.querySelectorAll('a, button')].find(on);
    if (!mine && !hit) return;
    (document.activeViewTransition ?? fading)?.skipTransition();
    if (mine) grab(e); else if (e.isPrimary && e.button === 0 && plain(e)) hit.click();
  });
  nav.addEventListener('pointermove', (e) => {
    if (!press || !e.isPrimary) return;
    track(e);
    if (calm.matches) { x = target; draw(); }
  });
  function letGo(e) {
    if (!press || !e.isPrimary) return;
    const { moved, away } = press;
    const to = Math.round(target / tab - 0.5);
    press = null;
    held = false;
    over = 0;
    letGoAt = performance.now();
    resize();
    if (e.type !== 'pointerup' || away) { aim(Math.max(0, current)); return; }
    aim(to);
    if (moved && to === current) return;
    // Long enough to see it land, short enough not to wait for it.
    setTimeout(() => links[to].click(), calm.matches ? 0 : moved ? 140 : 70);
  }
  nav.addEventListener('pointerup', letGo);
  nav.addEventListener('pointercancel', letGo);
  // The press above decides, so the browser's own click after it is dropped.
  // Keyboard and screen reader clicks come without a press and go through.
  nav.addEventListener('click', (e) => {
    if (e.isTrusted && plain(e) && performance.now() - letGoAt < 400 && e.detail > 0) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  // iOS: no link preview and no text selection under a held finger.
  nav.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
  // Back to a page the browser kept: the lens is still where it was let go.
  addEventListener('pageshow', (e) => { if (e.persisted && current >= 0) { aimed = current; measure(); } });

  /* -------------------------------------------------------- bend the light
     Concept: a displacement map. Each pixel of the map says "show what is
     this far away instead". It is flat in the middle and pushes inwards at
     the rim, which is what a thick glass edge does to what is behind it.
     Only Chromium can use an SVG filter as a backdrop; Safari and Firefox
     get .glass-edge instead: a ring that smears and brightens what is behind it. */
  const canBend = !!navigator.userAgentData?.brands?.some((b) => b.brand === 'Chromium');
  const bent = new Map();   // element -> { id, size }
  function refract(el) {
    const w = el.offsetWidth, h = el.offsetHeight;
    const was = bent.get(el);
    if (!w || was?.size === `${w}x${h}`) return;
    const id = was?.id ?? `bend-${bent.size}`;
    bent.set(el, { id, size: `${w}x${h}` });
    const RIM = 14;   // px of bent edge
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
    let svg = document.getElementById(`${id}-svg`);
    if (!svg) {
      body.insertAdjacentHTML('beforeend', `<svg id="${id}-svg" width="0" height="0" style="position:absolute" aria-hidden="true"></svg>`);
      svg = document.getElementById(`${id}-svg`);
    }
    svg.innerHTML = `<filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
      <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="soft"/>
      <feImage href="${c.toDataURL()}" x="0" y="0" width="${w}" height="${h}" result="map" preserveAspectRatio="none"/>
      <feDisplacementMap in="soft" in2="map" scale="32" xChannelSelector="R" yChannelSelector="G"/>
      <feColorMatrix type="saturate" values="1.6"/>
    </filter>`;
    el.style.setProperty('--bend', `url(#${id})`);
  }

  // -------------------------------------------------------------------- boot
  root.dataset.menu = '';
  document.currentScript.after(top, nav, theme);
  measure();
  mark();
  measure();                                   // first paint: already on the right tab, no slide
  new ResizeObserver(measure).observe(list);
  if (canBend) {
    root.dataset.bend = '';
    const pieces = document.querySelectorAll('.bottom-nav .glass, .theme-glass .glass, .top-nav .glass');
    pieces.forEach(refract);
    const watch = new ResizeObserver((all) => all.forEach((one) => refract(one.target)));
    pieces.forEach((el) => watch.observe(el));
  }
  addEventListener('DOMContentLoaded', mark);
  addEventListener('load', onScroll);
  if (onHomePage) {
    new MutationObserver(() => {
      if (body.dataset.view === 'home' && location.hash === '#home') scrollTo(0, 0);   // the tab means the very top
      mark();
    }).observe(body, { attributeFilter: ['data-view'] });
  }
})();
