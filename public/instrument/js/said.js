/*
 * The testimonials carousel on the about page.
 *
 * Concept: scroll-linked animation. The row is an ordinary scroller with
 * snap points, so swipe, trackpad and keys are the browser's own. This
 * file only reads how far it has scrolled and turns that into one number
 * per card, --d (0 is in front, 1 is one card away). CSS bends the card
 * round a drum from it, like a reel on its side. The motion follows the
 * finger because the finger is the clock.
 *
 * It never moves by itself: these are long quotes, and a card that leaves
 * while you read it is worse than no carousel.
 */
const row = document.querySelector('.said-list');
const nav = document.querySelector('.said-nav');
const still = matchMedia('(prefers-reduced-motion: reduce)');

if (row && nav && row.children.length > 1) {
  const cards = [...row.children];
  const last = cards.length - 1;
  const [prev, next] = nav.querySelectorAll('button');
  const strip = nav.querySelector('.said-digits');
  const spoken = nav.querySelector('.sr-only');
  let rests = [];      // the scroll position where each card is in front
  let current = -1;
  let queued = 0;

  /* First card rests against the left edge, last against the right, the rest in the middle. */
  function measure() {
    const max = row.scrollWidth - row.clientWidth;
    rests = cards.map((c) => Math.min(max, Math.max(0, c.offsetLeft - (row.clientWidth - c.offsetWidth) / 2)));
    draw();
  }

  function draw() {
    queued = 0;
    const x = row.scrollLeft;
    let i = 0;
    while (i < last - 1 && x > rests[i + 1]) i += 1;
    const at = Math.min(last, Math.max(0, i + (x - rests[i]) / (rests[i + 1] - rests[i] || 1)));
    cards.forEach((c, n) => c.style.setProperty('--d', Math.min(1, Math.max(-1, n - at)).toFixed(3)));
    const now = Math.round(at);
    if (now === current) return;
    current = now;
    strip.style.setProperty('--at', now);
    spoken.textContent = `${now + 1} of ${cards.length}`;
    // aria-disabled, not disabled: the button keeps keyboard focus at the end.
    prev.setAttribute('aria-disabled', now === 0);
    next.setAttribute('aria-disabled', now === last);
  }

  const go = (n) => row.scrollTo({ left: rests[Math.min(last, Math.max(0, n))], behavior: still.matches ? 'instant' : 'smooth' });

  row.addEventListener('scroll', () => { queued ||= requestAnimationFrame(draw); }, { passive: true });
  row.addEventListener('keydown', (e) => {
    const to = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: last }[e.key];
    if (to === undefined || e.metaKey || e.ctrlKey || e.altKey) return;
    e.preventDefault();
    go(to);
  });
  prev.addEventListener('click', () => go(current - 1));
  next.addEventListener('click', () => go(current + 1));
  new ResizeObserver(measure).observe(row);

  nav.hidden = false;
  row.dataset.live = '';
  measure();
}
