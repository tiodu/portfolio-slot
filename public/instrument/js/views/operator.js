/*
 * "Be the operator": a small back office beside the lobby it controls.
 * Move a widget in the list, or switch it off, and the lobby follows.
 * Data is `operator` in content/<slug>.js; styled in css/show.css.
 *
 * Concept: one order, two views, animated with FLIP (First, Last, Invert,
 * Play). The list in the page is the state. After a change, each item is
 * already in its new place, so we measure how far it jumped, put it back
 * with a transform, and let the transform run out.
 *
 * Three ways to move a widget: drag it; tap it, then tap its new place (for
 * anyone who can't drag, and for screen readers); or the arrow keys.
 */
import { cssEase } from '../tokens.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const HINT = 'Drag a widget. Or tap it, then tap its new place.';
const MOVE = 260;        // ms
const DRAG_FROM = 5;     // px: less than this is a tap

const grip = '<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" fill="currentColor"><circle cx="7.5" cy="5" r="1.4"/><circle cx="12.5" cy="5" r="1.4"/><circle cx="7.5" cy="10" r="1.4"/><circle cx="12.5" cy="10" r="1.4"/><circle cx="7.5" cy="15" r="1.4"/><circle cx="12.5" cy="15" r="1.4"/></svg>';

const places = (n) => ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'].slice(0, n - 1).concat('last');
const lobbyLabel = (names) => (names.length ? `The lobby, from the top: ${names.join(', ')}.` : 'The lobby is empty.');

export const renderOperator = ({ heading, text, widgets }) => `
    <section class="operator" aria-labelledby="operator-h" data-reveal>
      <h2 id="operator-h">${esc(heading)}</h2>
      <p class="op-text">${esc(text)}</p>
      <div class="op-desk">
        <div class="op-office">
          <ol class="op-list" role="list">
            ${widgets.map((w, i) => `<li class="op-row" data-widget="${i}">
              <button type="button" class="op-grip" aria-label="Move ${esc(w.name)}" aria-pressed="false">${grip}</button>
              <span class="op-name">${esc(w.name)}</span>
              <button type="button" class="op-switch" role="switch" aria-checked="true" aria-label="Show ${esc(w.name)}"><span></span></button>
            </li>`).join('\n            ')}
          </ol>
          <p class="op-hint" role="status">${HINT}</p>
        </div>
        <div class="op-lobby" role="img" aria-label="${esc(lobbyLabel(widgets.map((w) => w.name)))}">
          ${widgets.map((w, i) => `<div class="op-widget" data-widget="${i}"><span class="op-title">${esc(w.name)}</span><img src="${esc(w.src)}" alt="" width="${w.width}" height="${w.height}" loading="lazy" decoding="async" draggable="false"></div>`).join('\n          ')}
          <p class="op-empty" hidden>Nothing on show. Switch a widget back on.</p>
        </div>
      </div>
    </section>`;

export function wireOperator(root) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const list = root.querySelector('.op-list');
  const lobby = root.querySelector('.op-lobby');
  const hint = root.querySelector('.op-hint');
  const rows = () => [...list.children];
  const name = (row) => row.querySelector('.op-name').textContent;
  const isOn = (row) => row.querySelector('.op-switch').getAttribute('aria-checked') === 'true';
  const inLobby = (row) => lobby.querySelector(`[data-widget="${row.dataset.widget}"]`);

  /* ------------------------------------------------------------ motion */
  function flip(items, change, held) {
    const first = new Map(items.filter((el) => !el.hidden).map((el) => [el, el.getBoundingClientRect().top]));
    change();
    if (calm.matches) return;
    for (const el of items) if (el !== held) el.getAnimations().forEach((a) => a.cancel());
    const moves = items.filter((el) => el !== held && !el.hidden).map((el) => [el, first.has(el) ? first.get(el) - el.getBoundingClientRect().top : null]);
    for (const [el, by] of moves) {
      if (by === 0) continue;
      const from = by === null ? { opacity: 0, transform: 'scale(0.96)' } : { transform: `translateY(${by}px)` };
      el.animate([from, by === null ? { opacity: 1, transform: 'none' } : { transform: 'none' }], { duration: MOVE, easing: cssEase('standard') });
    }
  }

  /* ------------------------------------------------------------- state */
  function syncLobby() {
    const on = rows().filter(isOn);
    // It keeps its height while widgets are off, so the page below stays put.
    if (on.length === rows().length) lobby.style.minHeight = '';
    else if (!lobby.style.minHeight) lobby.style.minHeight = `${lobby.offsetHeight}px`;
    flip([...lobby.querySelectorAll('.op-widget')], () => {
      for (const row of rows()) {
        const widget = inLobby(row);
        widget.hidden = !isOn(row);
        lobby.append(widget);
      }
      lobby.querySelector('.op-empty').hidden = on.length > 0;
    });
    lobby.setAttribute('aria-label', lobbyLabel(on.map(name)));
  }

  /* The others step around the row that moves. It stays in the document the
     whole time, so it keeps the focus and the pointer. */
  function moveTo(row, to, held) {
    const from = rows().indexOf(row);
    const at = Math.max(0, Math.min(rows().length - 1, to));
    if (at === from) return false;
    flip(rows(), () => {
      const others = rows().filter((el) => el !== row);
      others.slice(0, at).forEach((el) => row.before(el));
      others.slice(at).reverse().forEach((el) => row.after(el));
    }, held);
    syncLobby();
    return true;
  }
  const say = (text) => { hint.textContent = text; };
  const sayPlace = (row) => say(`${name(row)} is now ${places(rows().length)[rows().indexOf(row)]}.`);

  /* ------------------------------------------------ tap, then tap again */
  let picked = null;
  function hold(row, on) {
    row.classList.toggle('is-held', on);
    inLobby(row).classList.toggle('is-held', on);
  }
  function pick(row) {
    if (picked) hold(picked, false);
    picked = row;
    if (row) hold(row, true);
    for (const el of rows()) {
      const button = el.querySelector('.op-grip');
      button.setAttribute('aria-pressed', String(el === row));
      button.setAttribute('aria-label', row && el !== row ? `Put ${name(row)} here, in place of ${name(el)}` : `Move ${name(el)}`);
    }
  }
  function tap(row) {
    if (!picked) { pick(row); say(`Now tap where ${name(row)} should go.`); return; }
    const moving = picked;
    pick(null);
    if (moving === row) { say(HINT); return; }
    moveTo(moving, rows().indexOf(row));
    sayPlace(moving);
  }

  /* -------------------------------------------------------------- drag */
  let drag = null;
  let dragged = false;      // the click that ends a drag is not a tap

  function follow(y) {
    const { row } = drag;
    const limit = list.clientHeight - row.offsetHeight;
    const top = Math.max(0, Math.min(limit, drag.top + y - drag.y));
    const middle = top + row.offsetHeight / 2;
    const to = rows().filter((el) => el !== row && el.offsetTop + el.offsetHeight / 2 < middle).length;
    moveTo(row, to, row);
    row.style.transform = `translateY(${top - row.offsetTop}px)`;
  }
  function drop(back) {
    if (!drag) return;
    const { row, on, from, id } = drag;
    drag = null;
    if (!on) return;
    if (row.hasPointerCapture(id)) row.releasePointerCapture(id);
    if (back) moveTo(row, from, row);
    const by = row.style.transform;
    row.style.transform = '';
    row.classList.remove('is-dragged');
    hold(row, false);
    if (!calm.matches) row.animate([{ transform: by }, { transform: 'none' }], { duration: MOVE, easing: cssEase('settle') });
    if (back || rows().indexOf(row) === from) say(HINT); else sayPlace(row);
  }

  list.addEventListener('pointerdown', (e) => {
    dragged = false;
    const row = e.target.closest('.op-row');
    if (!row || drag || e.button !== 0 || !e.isPrimary || e.target.closest('.op-switch')) return;
    // A finger on the name scrolls the page: only the grip drags (touch-action in show.css).
    if (e.pointerType !== 'mouse' && !e.target.closest('.op-grip')) return;
    drag = { row, id: e.pointerId, y: e.clientY, top: row.offsetTop, from: rows().indexOf(row), on: false };
  });
  list.addEventListener('pointermove', (e) => {
    if (e.pointerId !== drag?.id) return;
    if (!drag.on) {
      if (!e.buttons) { drag = null; return; }      // let go outside the list, before it became a drag
      if (Math.abs(e.clientY - drag.y) < DRAG_FROM) return;
      drag.on = dragged = true;
      pick(null);
      drag.row.setPointerCapture(e.pointerId);
      drag.row.querySelector('.op-grip').focus({ preventScroll: true });   // so Escape reaches us
      drag.row.classList.add('is-dragged');
      hold(drag.row, true);
    }
    follow(e.clientY);
  });
  list.addEventListener('pointerup', (e) => { if (e.pointerId === drag?.id) drop(false); });
  list.addEventListener('pointercancel', (e) => { if (e.pointerId === drag?.id) drop(true); });

  /* --------------------------------------------------- click and keys */
  list.addEventListener('click', (e) => {
    if (dragged) { dragged = false; return; }
    const row = e.target.closest('.op-row');
    if (!row) return;
    const toggle = e.target.closest('.op-switch');
    if (!toggle) { tap(row); return; }
    if (picked) pick(null);
    toggle.setAttribute('aria-checked', String(!isOn(row)));
    row.classList.toggle('is-off', !isOn(row));
    syncLobby();
    say(`${name(row)} is ${isOn(row) ? 'back in' : 'out of'} the lobby.`);
  });
  root.addEventListener('keydown', (e) => {
    // Escape lets go of the widget first; it must not also close the case study.
    if (e.key === 'Escape' && (picked || drag?.on)) {
      e.stopPropagation();
      if (drag?.on) { drop(true); return; }
      pick(null);
      say(HINT);
      return;
    }
    const row = e.target.closest('.op-grip')?.closest('.op-row');
    if (!row || e.metaKey || e.ctrlKey || e.altKey || drag?.on) return;
    const at = rows().indexOf(row);
    const to = { ArrowUp: at - 1, ArrowDown: at + 1, Home: 0, End: rows().length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    if (picked) pick(null);
    if (moveTo(row, to)) sayPlace(row);
  });
}
