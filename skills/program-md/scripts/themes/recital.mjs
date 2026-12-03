// School recital: bright, round and playful. Sky blue, sunshine yellow, coral and teal, with a wavy stave.
import { scope } from './scope.mjs';

const confetti = (n = 18, seed = 3) => {
  const colors = ['#ffc933', '#ff5c6c', '#14b8a6', '#ffffff'];
  let s = seed;
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  return Array.from({ length: n }, (_, i) => {
    const x = (r() * 100).toFixed(1);
    const y = (r() * 140).toFixed(1);
    const c = colors[i % colors.length];
    return i % 3 === 0
      ? `<rect x="${x}" y="${y}" width="2.2" height="2.2" rx=".5" fill="${c}" transform="rotate(${Math.round(r() * 80)} ${x} ${y})"/>`
      : `<circle cx="${x}" cy="${y}" r="${(0.9 + r() * 1.1).toFixed(1)}" fill="${c}"/>`;
  }).join('');
};

const wave = (y, color, w = 0.9) => `<path d="M-5 ${y} q 8.75 -5 17.5 0 t 17.5 0 t 17.5 0 t 17.5 0 t 17.5 0 t 17.5 0 t 17.5 0" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;

const cover = () => `<svg viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice">
<defs><linearGradient id="rcs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f7df0"/><stop offset="1" stop-color="#5aa9ff"/></linearGradient></defs>
<rect width="100" height="140" fill="url(#rcs)"/>
<circle cx="84" cy="22" r="17" fill="#ffc933"/><circle cx="84" cy="22" r="11" fill="#ffd966"/>
<path d="M0 118 q 25 -14 50 0 t 50 0 V140 H0z" fill="#14b8a6"/>
<path d="M0 126 q 25 -14 50 0 t 50 0 V140 H0z" fill="#ff5c6c"/>
<path d="M0 133 q 25 -12 50 0 t 50 0 V140 H0z" fill="#ffc933"/>
${[0, 1, 2, 3, 4].map((i) => wave(86 + i * 3.2, '#ffffff', 0.55)).join('')}
<g stroke="#1c2b4d" stroke-width=".8" stroke-linecap="round"><path d="M22 83 V 66"/><path d="M47 87 V 70"/><path d="M71 80 V 63"/></g>
<circle cx="20.4" cy="83.6" r="3.1" fill="#ff5c6c" stroke="#1c2b4d" stroke-width=".8"/><circle cx="45.4" cy="87.6" r="3.1" fill="#ffc933" stroke="#1c2b4d" stroke-width=".8"/><circle cx="69.4" cy="80.6" r="3.1" fill="#14b8a6" stroke="#1c2b4d" stroke-width=".8"/>
<path d="M22 66 q 9 1 9 7" fill="none" stroke="#1c2b4d" stroke-width=".8" stroke-linecap="round"/>
${confetti(22, 7)}
</svg>`;

const corners = () => `<svg viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice"><circle cx="100" cy="0" r="14" fill="#ffc933"/><circle cx="100" cy="0" r="8.5" fill="#ffd966"/><circle cx="0" cy="140" r="12" fill="#14b8a6"/><circle cx="0" cy="140" r="7" fill="#4fd1c1"/><circle cx="6" cy="9" r="1.2" fill="#ff5c6c"/><circle cx="94" cy="131" r="1.4" fill="#3b82f6"/><rect x="92" y="20" width="2.4" height="2.4" rx=".5" fill="#ff5c6c" transform="rotate(25 93 21)"/></svg>`;

const webCover = () => `<svg viewBox="0 0 100 140" preserveAspectRatio="xMidYMax slice">
<rect width="100" height="140" fill="#2f7df0"/>
<circle cx="88" cy="14" r="15" fill="#ffc933"/><circle cx="88" cy="14" r="9.5" fill="#ffd966"/>
<path d="M0 118 q 25 -14 50 0 t 50 0 V140 H0z" fill="#14b8a6"/>
<path d="M0 126 q 25 -14 50 0 t 50 0 V140 H0z" fill="#ff5c6c"/>
<path d="M0 133 q 25 -12 50 0 t 50 0 V140 H0z" fill="#ffc933"/>
${confetti(14, 5)}
</svg>`;

const back = () => `<svg viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice"><rect width="100" height="140" fill="#14b8a6"/><circle cx="12" cy="18" r="22" fill="#ffc933"/><circle cx="92" cy="120" r="26" fill="#ff5c6c"/>${wave(105, '#ffffff', 0.7)}${wave(110, '#ffffff', 0.7)}${confetti(16, 11)}</svg>`;

const css = scope('recital', `
.T{--paper:#fffef9;--ink:#1c2b4d;--muted:#54618a;--accent:#ff5c6c;--yellow:#ffc933;--teal:#0e9f90;--sky:#2f7df0;--line:#e3e8f6;--soft:#f1f5ff;
  --display:"Baloo 2","Fredoka","Trebuchet MS",sans-serif;--text:"Nunito","Trebuchet MS",sans-serif;--base:10pt;--cols:2}
.T .page-cover{background:#2f7df0;color:#fff}
.T .page-back{background:#14b8a6;color:#fff}
.T .cover{align-items:center;justify-content:flex-start;text-align:center;padding:7em 3.6em 0;z-index:1}
.T .c-kind{font-family:var(--display);font-weight:800;background:var(--yellow);color:var(--ink);padding:.15em 1.1em;border-radius:99px;transform:rotate(-3deg);font-size:1.15em;box-shadow:.12em .14em 0 var(--ink)}
.T .c-title{margin-top:.55em;font-family:var(--display);font-weight:800;font-size:3.45em;line-height:.95;color:#fff;text-shadow:.05em .06em 0 var(--ink);text-wrap:balance}
.T .c-sub{font-family:var(--display);font-weight:600;font-size:1.35em;margin-top:.5em;color:#fff}
.T .c-meta{position:absolute;left:3em;right:3em;bottom:2.4em;background:#fff;color:var(--ink);border-radius:1.4em;padding:.9em 1.2em;display:grid;gap:.1em;border:.17em solid var(--ink);box-shadow:.25em .25em 0 var(--ink);font-weight:800}
.T .c-date{font-size:1.1em}
.T .c-venue{color:var(--accent);font-size:1em}
.T .c-org{position:absolute;top:2.2em;left:0;right:0;font-family:var(--display);font-weight:700;font-size:.95em;color:#fff;letter-spacing:.03em}
.T .back{align-items:center;justify-content:center;gap:1.8em;text-align:center;padding:4em 3.4em;z-index:1}
.T .b-sponsors,.T .b-qr,.T .b-foot{background:#fff;color:var(--ink);border-radius:1.2em;padding:.9em 1.4em;border:.17em solid var(--ink);box-shadow:.22em .22em 0 var(--ink)}
.T .b-sponsors h2{font-family:var(--display);font-weight:800;color:var(--accent);font-size:1.15em}
.T .b-sponsors ul{list-style:none;margin-top:.3em;font-weight:700}
.T .b-qr{display:grid;justify-items:center;gap:.5em}
.T .qr{width:8em;height:8em;padding:0}
.T .b-qr-cap{font-weight:800;font-size:.95em}
.T .b-url{font-size:.85em;color:var(--muted);font-weight:600}
.T .b-foot{display:grid;font-weight:700;font-size:.9em}
.T .runhead{font-family:var(--display);font-weight:700;font-size:.95em;color:var(--sky);border-bottom:.25em dotted var(--yellow);padding-bottom:.4em}
.T .folio{font-family:var(--display);font-weight:800;color:#fff;background:var(--accent);width:2em;height:2em;border-radius:50%;display:grid;place-items:center;bottom:1.4em;font-size:.95em}
.T .blk-h{display:inline-block;font-family:var(--display);font-weight:800;font-size:1.3em;line-height:1.1;background:var(--yellow);color:var(--ink);padding:.1em .8em .15em;border-radius:99px;transform:rotate(-1.5deg);box-shadow:.1em .1em 0 var(--ink)}
.T .blk-h small{font-size:.6em;margin-inline-start:.6em;opacity:.7}
.T .glance dt{font-family:var(--display);font-weight:800;color:var(--accent)}
.T .glance dd{font-weight:700}
.T .contents a{font-weight:700}
.T .c-n{font-family:var(--display);font-weight:800;color:var(--sky)}
.T .welcome .prose,.T .thanks .prose{font-weight:600}
.T .sec{margin:1.2em 0 1em}
.T .sec-t{font-family:var(--display);font-weight:800;font-size:1.9em;color:var(--sky);line-height:1}
.T .sec-s{font-weight:700;color:var(--muted)}
.T .entry{position:relative;grid-template-columns:minmax(0,1fr) auto;background:var(--soft);border:.14em solid var(--ink);border-radius:1.1em;padding:.8em 1em .8em 3.5em;margin-bottom:1em;box-shadow:.2em .2em 0 var(--line)}
.T .entry.has-time{grid-template-columns:auto minmax(0,1fr) auto}
.T .entry::before{content:attr(data-n);position:absolute;left:.7em;top:.75em;width:1.9em;height:1.9em;border-radius:50%;background:var(--accent);color:#fff;display:grid;place-items:center;font-family:var(--display);font-weight:800;font-size:1.05em;border:.1em solid var(--ink)}
.T .entry:nth-child(3n+2)::before{background:var(--teal)}
.T .entry:nth-child(3n)::before{background:var(--sky)}
.T .e-kind{font-family:var(--display);font-weight:800;font-size:.85em;color:var(--accent)}
.T .e-title{font-family:var(--display);font-weight:800;font-size:1.4em;line-height:1.08}
.T .e-sub{font-weight:600;color:var(--muted)}
.T .e-by{font-weight:700;color:var(--muted);margin-top:.1em}
.T .e-perf{display:inline-block;background:var(--teal);color:#fff;padding:.05em .8em;border-radius:99px;font-weight:800;font-size:.9em;margin-top:.35em}
.T .e-dur{font-family:var(--display);font-weight:800;color:var(--sky);font-size:.95em}
.T .e-time{font-family:var(--display);font-weight:800;color:var(--sky)}
.T .e-note{font-weight:600;font-size:.95em}
.T .e-text{font-weight:600;font-style:italic;font-size:.95em}
.T .interval{background:var(--yellow);border:.14em solid var(--ink);border-radius:99px;padding:.35em 1.4em;font-family:var(--display);font-weight:800;font-size:1.15em;margin:1.1em 0 1.2em;box-shadow:.15em .15em 0 var(--ink)}
.T .group .roll{margin-top:.6em}
.T .p{padding:.12em 0}
.T .p-name{font-weight:800}
.T .p-name::before{content:"";display:inline-block;width:.6em;height:.6em;border-radius:50%;background:var(--accent);margin-inline-end:.45em}
.T .p:nth-child(3n+2) .p-name::before{background:var(--teal)}
.T .p:nth-child(3n) .p-name::before{background:var(--sky)}
.T .p-role{color:var(--muted);font-weight:700;font-size:.92em}
.T .p-bio{font-weight:600;font-size:.88em;color:var(--muted)}
.T .lines{color:var(--sky)}
.T .cover-sheet{display:block;background:#2f7df0;color:#fff;margin:-3.2em -3.4em 1.4em;padding:2em 3.4em 1.6em;border-radius:0 0 2em 2em;position:relative}
.T .cover-sheet .c-kind{display:inline-block;margin-bottom:.4em}
.T .cover-sheet .c-title{font-size:2.9em;margin-top:.1em}
.T .cover-sheet .c-meta{position:static;display:flex;flex-wrap:wrap;gap:.2em 1.4em;background:none;color:#fff;border:0;box-shadow:none;padding:0;margin-top:.7em}
.T .cover-sheet .c-venue{color:var(--yellow)}
.T .cover-sheet .c-org{position:static;text-align:left;margin-top:.5em}
.T .page-sheet{--base:8.6pt}
.T .page-sheet .entry{padding:.5em .8em .5em 3em;margin-bottom:.6em}
.T .page-sheet .entry::before{top:.45em}
.T .page-sheet .e-title{font-size:1.2em}
.T .page-sheet .sec{margin:.7em 0 .6em}
.T .page-sheet .blk-h{font-size:1.1em}
.T .page-sheet .b-sponsors{background:none;border:0;box-shadow:none;padding:0}
.T .page-sheet .b-sponsors ul{display:flex;flex-wrap:wrap;gap:.1em 1.2em}
.T .s-foot{display:flex;align-items:flex-end;justify-content:space-between;gap:1.4em;border-top:.25em dotted var(--yellow);padding-top:.8em;margin-top:.8em;font-weight:800}
.T .s-foot .qr{width:5em;height:5em}
.T .s-foot .b-qr{background:none;border:0;box-shadow:none;padding:0}
.T .w-hero{background:#2f7df0;color:#fff;text-align:center;padding:3.4rem 0 8rem}
.T .web-cover{display:grid;grid-template-columns:minmax(0,1fr);justify-items:center}
.T .w-hero .c-title{font-size:clamp(2.6rem,13vw,3.6rem)}
.T .w-hero .c-meta{position:static;margin-top:1.6rem;font-size:.95rem}
.T .w-hero .c-run{margin-top:1rem;font-weight:800;color:var(--ink);background:#fff;display:inline-block;padding:.3em 1em;border-radius:1em}
.T .w-nav a{border:.12em solid var(--ink);font-weight:800;background:var(--yellow);color:var(--ink)}
.T .w-sec .blk-h{margin-bottom:.6rem}
.T.web .entry{padding:.9rem 1rem .9rem 3.4rem;margin-bottom:.9rem;border-top:.14em solid var(--ink)}
.T.web .e-title{font-size:1.35rem}
.T .w-foot .cal{background:var(--yellow);color:var(--ink);border-radius:99px;border-width:.14em}
`);

export default {
  id: 'recital',
  label: 'School recital',
  mood: 'Sky blue, sunshine yellow and coral. Round letters, numbered cards, a wavy stave.',
  fonts: ['Baloo+2:wght@600;700;800', 'Nunito:ital,wght@0,600;0,700;0,800;1,600'],
  metrics: { cpl: 66, density: 1.12, gap: 1.8, cols: 2, head: 3.4, sec: 5.6, row: 1.1 },
  themeColor: '#2f7df0',
  qr: { dark: '#1c2b4d', light: '#ffffff' },
  art: (which, m) => (which === 'web' ? webCover() : which === 'cover' ? cover() : which === 'back' ? back() : which === 'flow' || which === 'notes' ? corners() : (void m, '')),
  css,
};
