/*
 * Covers for the Links page, drawn in code: one small picture per link that
 * shows the idea behind it, never the site's logo or a copied screenshot.
 *
 * Concept: one visual grammar. Every cover uses the same 320 x 200 board and
 * the same few classes (css/resources.css), and each list sets the colours,
 * so 27 drawings read as one set and follow dark mode for free.
 *
 *   f  solid ink      s  ink line      a  solid highlight   h  highlight line
 *   p  solid panel    q  soft ink fill
 *
 * A link names its cover in resources.js: cover: 'spring'.
 */
const each = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const r1 = (n) => Math.round(n * 10) / 10;

const wave = (() => {                       // a damped spring, plotted
  let d = 'M40 160';
  for (let x = 0; x <= 240; x += 4) d += ` L${40 + x} ${r1(84 + 76 * Math.exp(-x / 62) * Math.cos(x / 15))}`;
  return d;
})();

const drawings = {
  // Articles
  'design-code': `<rect class="p" x="44" y="44" width="112" height="112"/><rect class="s" x="44" y="44" width="112" height="112"/>
    ${[[44, 44], [156, 44], [44, 156], [156, 156]].map(([x, y]) => `<rect class="a" x="${x - 8}" y="${y - 8}" width="16" height="16"/>`).join('')}
    <circle class="f" cx="100" cy="100" r="28"/>
    <path class="s" d="M208 68l-24 32 24 32M256 68l24 32-24 32M242 56l-20 88"/>`,
  people: each(10, (i) => {
    const x = 56 + (i % 5) * 52, y = i < 5 ? 52 : 132, c = i === 3 || i === 5 ? 'a' : 'f';
    return `<circle class="${c}" cx="${x}" cy="${y}" r="13"/><path class="${c}" d="M${x - 20} ${y + 40}a20 20 0 0 1 40 0z"/>`;
  }),
  gesture: `<rect class="q" x="60" y="60" width="200" height="80" rx="40"/>
    <path class="s" d="M94 100h54m-18-18 18 18-18 18"/>
    <circle class="h" cx="220" cy="100" r="46"/><circle class="a" cx="220" cy="100" r="28"/>`,
  press: `<rect class="s" x="48" y="52" width="224" height="96" rx="48" stroke-dasharray="2 14"/>
    <rect class="f" x="66" y="64" width="188" height="72" rx="36"/>
    <path class="a" d="M186 92l54 22-24 9-10 24z" transform="translate(6 14) scale(1.02)"/>`,
  radii: `<path class="s" d="M52 220V108a72 72 0 0 1 72-72h220"/>
    <path class="h" d="M84 220V108a40 40 0 0 1 40-40h220"/>
    <path class="f" d="M116 220V108a8 8 0 0 1 8-8h220v120z"/>`,
  spring: `<path class="q" d="M40 82h240v4H40z"/><path class="s" d="${wave}"/><circle class="a" cx="280" cy="84" r="17"/>`,

  // Design systems
  components: `<rect class="f" x="40" y="42" width="68" height="36" rx="18"/><circle class="a" cx="90" cy="60" r="12"/>
    <circle class="s" cx="160" cy="60" r="18"/><circle class="f" cx="160" cy="60" r="8"/>
    <rect class="a" x="214" y="42" width="66" height="36" rx="8"/>
    <rect class="f" x="54" y="120" width="38" height="38" rx="8"/><path class="k" d="M63 139l8 8 13-15"/>
    <rect class="s" x="127" y="122" width="66" height="34" rx="8"/><path class="s" d="M140 132v14"/>
    <path class="s" d="M214 139h66"/><circle class="a" cx="252" cy="139" r="13"/>`,
  unstyled: `<rect class="s" x="76" y="34" width="168" height="40" rx="8" stroke-dasharray="1 11"/><path class="h" d="M206 48l10 10 10-10"/>
    <rect class="s" x="76" y="90" width="168" height="78" rx="8" stroke-dasharray="1 11"/>
    <path class="s" d="M100 114h84M100 144h56"/><circle class="a" cx="222" cy="114" r="8"/>`,
  copy: `<rect class="s" x="68" y="36" width="124" height="96" rx="14"/>
    <rect class="f" x="126" y="68" width="124" height="96" rx="14"/><path class="k" d="M188 94v44M166 116h44"/>`,
  type: `${each(5, (i) => `<path class="g" d="M${40 + i * 60} 24v152"/>`)}${each(3, (i) => `<path class="g" d="M40 ${40 + i * 60}h240"/>`)}
    <path class="s w" d="M62 158l42-116 42 116M77 118h54"/><circle class="s w" cx="212" cy="126" r="32"/><path class="h w" d="M246 90v68"/>`,
  tokens: `<path class="s" d="M84 100h52M136 100c36 0 24-56 66-56M136 100h66M136 100c36 0 24 56 66 56"/>
    <circle class="a" cx="72" cy="100" r="30"/>
    <circle class="f" cx="226" cy="44" r="19"/><rect class="f" x="207" y="82" width="38" height="36" rx="7"/><rect class="f" x="207" y="140" width="72" height="32" rx="16"/>`,

  // Inspiration
  checklist: each(3, (i) => {
    const y = 38 + i * 48, on = i < 2;
    return `<rect class="${on ? 'f' : 's'}" x="62" y="${y}" width="30" height="30" rx="8"/>${on ? `<path class="k" d="M70 ${y + 15}l6 7 10-13"/>` : ''}<path class="${on ? 's' : 'h'}" d="M118 ${y + 15}h${[138, 98, 122][i]}"/>`;
  }),
  spell: `<path class="a" d="M196 24q6 42 48 48-42 6-48 48-6-42-48-48 42-6 48-48z"/>
    <path class="a" d="M262 118q3 19 22 22-19 3-22 22-3-19-22-22 19-3 22-22z"/>
    <path class="f" d="M70 74l82 32-35 14-14 36z"/>`,
  frames: `<rect class="f" x="0" y="44" width="320" height="112"/>
    ${each(9, (i) => `<rect class="b" x="${8 + i * 36}" y="52" width="16" height="9" rx="2"/><rect class="b" x="${8 + i * 36}" y="139" width="16" height="9" rx="2"/>`)}
    ${each(4, (i) => `<rect class="b" x="${8 + i * 78}" y="70" width="70" height="60" rx="5"/><circle class="a" cx="${43 + i * 78}" cy="${[116, 96, 86, 100][i]}" r="11"/>`)}`,
  twist: each(8, (i) => `<rect class="${i === 7 ? 'a' : 's n'}" x="${r1(-76 + i * 9)}" y="${r1(-76 + i * 9)}" width="${152 - i * 18}" height="${152 - i * 18}" transform="translate(160 100) rotate(${i * 11})"/>`),

  // Tools
  terminal: `<rect class="f" x="52" y="34" width="216" height="132" rx="14"/>
    <path class="k" d="M80 72l18 16-18 16"/><rect class="a" x="114" y="74" width="18" height="30"/><path class="k" d="M80 136h92" opacity=".45"/>`,
  cube: `<path class="q" d="M160 28l66 36v72l-66 36-66-36V64z"/><path class="a" d="M160 28l66 36-66 36-66-36z"/>
    <path class="s" d="M160 28l66 36v72l-66 36-66-36V64zM94 64l66 36 66-36M160 100v72"/>`,
  mesh: `<path class="q" d="M160 28l62 36v72l-62 36-62-36V64z"/>
    <path class="s n" d="M160 28l62 36v72l-62 36-62-36V64zM160 28l-34 52h68zM160 144l-34-64M160 144l34-64M98 64l28 16-28 56 62 8 62-8-28-56 28-16M160 144v28"/>
    ${[[160, 28], [222, 64], [222, 136], [160, 172], [98, 136], [98, 64], [126, 80], [194, 80]].map(([x, y]) => `<circle class="f" cx="${x}" cy="${y}" r="7"/>`).join('')}<circle class="a" cx="160" cy="144" r="11"/>`,
  motion: `${each(5, (i) => `<circle class="f" cx="${r1(56 + i * i * 7 + i * 8)}" cy="100" r="28" opacity="${[0.08, 0.14, 0.22, 0.34, 0.5][i]}"/>`)}<circle class="a" cx="252" cy="100" r="32"/>`,
  fluid: `<path class="q" d="M36 156L284 156 284 40z"/><path class="h" d="M36 156L284 40"/>
    ${[[60, 14], [116, 34], [186, 62], [262, 98]].map(([x, h]) => `<path class="s" d="M${x} 156v-${h}"/>`).join('')}`,
  oklch: each(12, (i) => `<rect x="${40 + i * 20}" y="${r1(66 - 26 * Math.sin(i / 11 * Math.PI))}" width="20.5" height="${r1(68 + 52 * Math.sin(i / 11 * Math.PI))}" style="fill:oklch(.72 .15 ${i * 30})"/>`),

  // Portfolios
  shelves: `<path class="s" d="M44 50h50M44 80h38M44 110h44"/>
    ${each(4, (i) => `<rect class="${i === 1 ? 'a' : 'f'}" x="${126 + (i % 2) * 80}" y="${36 + (i > 1 ? 70 : 0)}" width="68" height="58" rx="8"/>`)}`,
  list: each(4, (i) => `<circle class="${i === 1 ? 'a' : 'f'}" cx="68" cy="${46 + i * 36}" r="8"/><path class="s" d="M96 ${46 + i * 36}h${[112, 156, 88, 132][i]}"/>`),
  drive: `<path class="q" d="M0 200V152Q90 128 170 142T320 128V200z"/>
    <path class="f" d="M82 136v-28q0-10 10-11l22-3 24-30q5-6 13-6h42q8 0 12 6l18 30 14 4q9 3 9 12v26z"/>
    <path class="b" d="M132 94l17-21h20v21zM179 73h15l12 21h-27z"/>
    <circle class="a" cx="122" cy="138" r="19"/><circle class="a" cx="210" cy="138" r="19"/><circle class="f" cx="122" cy="138" r="7"/><circle class="f" cx="210" cy="138" r="7"/>`,
  quiet: `<circle class="a" cx="118" cy="68" r="9"/><path class="s n" d="M112 100h96M112 120h72M112 140h84"/>`,

  // Agent skills
  handoff: `<path class="s" d="M72 100h176"/>${each(3, (i) => `<rect class="${i === 2 ? 'a' : 'f'}" x="${40 + i * 86}" y="66" width="68" height="68" rx="14"/><path class="k${i === 2 ? ' d' : ''}" d="${['M58 90h32M58 110h20', 'M144 88l12 12-12 12M164 112h14', 'M232 101l10 11 18-22'][i]}"/>`)}`,
  taste: `<rect class="q" x="44" y="40" width="136" height="120" rx="14"/><circle class="a" cx="84" cy="78" r="16"/><path class="f" d="M44 146l44-40 30 24 28-22 34 32v6q0 14-14 14H58q-14 0-14-14z"/>
    ${each(3, (i) => `<rect class="${['a', 'f', 'q'][i]}" x="216" y="${40 + i * 44}" width="60" height="32" rx="8"/>`)}`,
};

export const cover = (name) => (drawings[name]
  ? `<svg class="res-cover" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${drawings[name]}</svg>`
  : '');
