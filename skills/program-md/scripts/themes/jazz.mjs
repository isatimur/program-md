// Jazz club: black sleeve, a cropped blue record, amber type in a tall condensed face.
import { scope } from './scope.mjs';

const record = (x, y, r) => {
  const rings = [];
  for (let k = r - 3; k > 19; k -= 3.4) rings.push(`<circle cx="${x}" cy="${y}" r="${k.toFixed(1)}" fill="none" stroke="#3552d8" stroke-width=".22" opacity=".55"/>`);
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="#16205f"/>${rings.join('')}<path d="M${x - r * 0.7} ${y - r * 0.7}A${r} ${r} 0 0 1 ${x + r * 0.7} ${y - r * 0.7}" fill="none" stroke="#fff" stroke-width=".35" opacity=".2"/><circle cx="${x}" cy="${y}" r="16" fill="#f2a007"/><circle cx="${x}" cy="${y}" r="15" fill="none" stroke="#0c0c0e" stroke-width=".25" opacity=".6"/><circle cx="${x}" cy="${y}" r="1.8" fill="#0c0c0e"/>`;
};

const art = (which) => {
  if (which === 'cover' || which === 'web') return `<svg viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice"><rect width="100" height="140" fill="#0c0c0e"/>${record(92, 96, 62)}<rect x="0" y="0" width="100" height="3.2" fill="#f2a007"/></svg>`;
  if (which === 'back') return `<svg viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice"><rect width="100" height="140" fill="#0c0c0e"/>${record(8, 126, 48)}<rect x="0" y="136.8" width="100" height="3.2" fill="#f2a007"/></svg>`;
  return '';
};

const css = scope('jazz', `
.T{--paper:#f1efe9;--ink:#0e0f12;--muted:#55565c;--accent:#c27a00;--amber:#f2a007;--blue:#2447d1;--line:#cfcbc0;
  --display:"Anton","Impact","Arial Narrow",sans-serif;--text:"Barlow Condensed","Arial Narrow",sans-serif;--base:11pt;--cols:2}
.T.web{--paper:#0e0f12;--ink:#f1efe9;--muted:#a9a8a2;--accent:#f2a007;--line:#2a2b30}
.T .page-cover,.T .page-back{background:#0c0c0e;color:#f1efe9}
.T .cover{justify-content:flex-start;align-items:flex-start;text-align:left;padding:4.2em 3.6em 3.4em;z-index:1}
.T .c-kind{font-family:var(--display);letter-spacing:.14em;text-transform:uppercase;background:var(--amber);color:#0c0c0e;padding:.25em .8em .1em;font-size:1.05em}
.T .c-title{margin-top:.55em;font-family:var(--display);font-weight:400;text-transform:uppercase;font-size:4.6em;line-height:.92;letter-spacing:.005em;color:#f1efe9;text-wrap:balance;max-width:7em}
.T .c-sub{margin-top:.7em;font-weight:600;letter-spacing:.14em;text-transform:uppercase;font-size:1.25em;color:var(--amber)}
.T .c-meta{position:absolute;left:2.88em;bottom:3.6em;display:grid;gap:.1em;font-weight:600;letter-spacing:.12em;text-transform:uppercase;font-size:1.25em}
.T .c-date{color:#f1efe9}
.T .c-venue{color:var(--amber)}
.T .c-org{position:absolute;left:4.24em;bottom:2em;letter-spacing:.2em;text-transform:uppercase;font-size:.85em;color:#a9a8a2}
.T .back{justify-content:flex-start;align-items:flex-start;gap:1.8em;padding:4em 3.6em;z-index:1}
.T .b-sponsors h2{font-family:var(--display);font-weight:400;letter-spacing:.12em;text-transform:uppercase;color:var(--amber);font-size:1.3em}
.T .b-sponsors ul{list-style:none;margin-top:.4em;font-weight:600;font-size:1.2em;text-transform:uppercase;letter-spacing:.08em}
.T .b-qr{display:grid;gap:.5em;justify-items:start}
.T .qr{width:8em;height:8em;padding:.5em;background:#f1efe9}
.T .b-qr-cap{font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--amber)}
.T .b-url{color:#c9c8c2;letter-spacing:.06em}
.T .b-foot{position:absolute;right:3.6em;bottom:3.4em;text-align:right;letter-spacing:.14em;text-transform:uppercase;font-weight:600;font-size:.95em;color:#f1efe9}
.T .runhead{font-family:var(--display);letter-spacing:.14em;text-transform:uppercase;font-size:.95em;text-align:left;border-bottom:.3em solid var(--ink);padding-bottom:.35em}
.T .folio{font-family:var(--display);font-size:1.1em;color:var(--blue)}
.T .blk-h{font-family:var(--display);font-weight:400;letter-spacing:.1em;text-transform:uppercase;font-size:1.5em;line-height:1;display:flex;align-items:center;gap:.5em}
.T .blk-h::before{content:"";width:.5em;height:.5em;background:var(--blue);flex:none}
.T .blk-h small{font-family:var(--text);font-size:.5em;letter-spacing:.14em;color:var(--muted)}
.T .glance dt{font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--blue);font-size:.95em}
.T .glance dd{font-weight:600;font-size:1.05em}
.T .contents a{font-weight:600;letter-spacing:.05em;text-transform:uppercase}
.T .c-n{font-family:var(--display);color:var(--blue)}
.T .welcome .prose,.T .thanks .prose{font-weight:500;font-size:1.05em}
.T .sec{margin:1.2em 0 1em;background:var(--ink);color:var(--paper);padding:.35em .7em .15em;display:flex;align-items:baseline;gap:.8em}
.T .sec-t{font-family:var(--display);font-weight:400;text-transform:uppercase;letter-spacing:.08em;font-size:1.8em;line-height:1.1}
.T .sec-s{font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--amber);font-size:.95em}
.T .entry,.T .entry.has-time{grid-template-columns:3.4em minmax(0,1fr) auto;border-bottom:1px solid var(--line);padding-bottom:.8em;margin-bottom:.9em}
.T .entry::before{content:attr(data-n);grid-column:1;grid-row:1;font-family:var(--display);font-size:2.3em;line-height:.95;color:var(--amber);-webkit-text-stroke:1px var(--ink)}
.T .entry.has-time::before{display:none}
.T .e-main{grid-column:2}
.T .entry>.e-time{grid-column:1;font-family:var(--display);font-size:1.5em;line-height:1.1;color:var(--blue)}
.T .entry>.e-dur{grid-column:3}
.T .e-kind{font-weight:700;letter-spacing:.2em;text-transform:uppercase;font-size:.8em;color:var(--blue)}
.T .e-title{font-weight:700;text-transform:uppercase;letter-spacing:.02em;font-size:1.7em;line-height:1}
.T .e-sub{color:var(--muted);font-weight:500}
.T .e-by{font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--blue);font-size:.95em;margin-top:.15em}
.T .e-perf{font-weight:500;margin-top:.1em}
.T .e-dur{font-family:var(--display);font-size:1.1em;color:var(--ink);letter-spacing:.05em;white-space:nowrap}
.T .e-note{font-weight:500;font-size:.98em}
.T .e-text{font-weight:500;font-style:italic;font-size:1em}
.T .interval{background:var(--amber);color:#0c0c0e;padding:.35em .8em .2em;font-family:var(--display);letter-spacing:.2em;text-transform:uppercase;font-size:1.25em;margin:1em 0 1.1em}
.T .roll{margin-top:.7em}
.T .p{border-bottom:1px solid var(--line);padding:.18em 0}
.T .p-name{font-weight:700;letter-spacing:.04em;text-transform:uppercase}
.T .p-role{color:var(--muted);font-weight:500;letter-spacing:.06em;text-transform:uppercase;font-size:.85em;margin-inline-start:auto}
.T .p-bio{font-weight:500;color:var(--muted);font-size:.92em}
.T .group-crew .roll{columns:1}
.T .lines{color:var(--ink)}
.T .cover-sheet{display:block;background:#0c0c0e;color:#f1efe9;margin:-3.2em -3.4em 1.3em;padding:1.8em 3.4em 1.4em;border-bottom:.5em solid var(--amber);min-height:9em}
.T .cover-sheet .c-title{font-size:3.4em;max-width:none}
.T .cover-sheet .c-kind{display:inline-block}
.T .cover-sheet .c-meta{position:static;display:flex;flex-wrap:wrap;gap:.2em 1.6em;margin-top:.8em;font-size:1.05em}
.T .cover-sheet .c-org{position:static;margin-top:.6em}
.T .page-sheet{--base:9.2pt}
.T .page-sheet .p{padding:.05em 0}
.T .page-sheet .group{margin-bottom:.8em}
.T .page-sheet .roll{margin-top:.4em}
.T .cover-sheet{min-height:0;padding-top:1.3em;padding-bottom:1.1em;margin-bottom:1em}
.T .cover-sheet .c-title{font-size:2.9em}
.T .page-sheet .entry,.T .page-sheet .entry.has-time{padding-bottom:.5em;margin-bottom:.6em}
.T .page-sheet .entry::before{font-size:1.9em}
.T .page-sheet .e-title{font-size:1.4em}
.T .page-sheet .sec{margin:.9em 0 .7em}
.T .page-sheet .sec-t{font-size:1.4em}
.T .page-sheet .b-sponsors ul{display:flex;flex-wrap:wrap;gap:.1em 1.2em}
.T .s-foot{display:flex;align-items:flex-end;justify-content:space-between;gap:1.4em;border-top:.3em solid var(--ink);padding-top:.7em;margin-top:.8em;font-weight:600;letter-spacing:.1em;text-transform:uppercase}
.T .s-foot .qr{width:5em;height:5em;padding:0;background:none}
.T .s-foot .b-qr{text-align:start}
.T .s-foot .b-qr-cap{color:var(--blue)}
.T .s-foot .b-url{color:var(--muted)}
.T .w-hero{background:#0c0c0e;color:#f1efe9;padding:3.2rem 0 3rem;min-height:26rem}
.T .web-cover{display:grid;grid-template-columns:minmax(0,1fr);justify-items:start;min-height:20rem}
.T .w-hero .c-title{font-size:clamp(3.2rem,19vw,4.6rem);max-width:none}
.T .w-hero .c-meta{position:static;margin-top:1.6rem;font-size:1.1rem;background:rgba(12,12,14,.78);padding:.5rem .8rem;margin-inline:-.8rem}
.T .w-hero .c-run{margin-top:1rem;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--amber);font-size:.9rem}
.T .w-nav{background:#0e0f12}
.T .w-nav a{border-radius:0;font-weight:700;letter-spacing:.12em;text-transform:uppercase;font-size:.85rem;border-color:var(--amber);color:var(--amber)}
.T .w-sec .blk-h{margin-bottom:.6rem}
.T.web .entry,.T.web .entry.has-time{border-top:1px solid var(--line);border-bottom:0;padding:1rem 0}
.T.web .e-title{font-size:1.6rem}
.T.web .sec{margin:1.4rem 0 .6rem}
.T.web .p{border-top:1px solid var(--line);border-bottom:0}
.T.web .interval{margin:.8rem 0}
.T .e-more summary{color:var(--amber);font-weight:700;letter-spacing:.14em;text-transform:uppercase}
.T .w-foot .cal{border-radius:0;color:var(--amber);letter-spacing:.14em;text-transform:uppercase}
`);

export default {
  id: 'jazz',
  label: 'Jazz club',
  mood: 'Black sleeve, a cropped blue record, amber type in a tall condensed face.',
  fonts: ['Anton', 'Barlow+Condensed:ital,wght@0,500;0,600;0,700;1,500'],
  metrics: { cpl: 84, density: 1.0, gap: 1.4, cols: 2, head: 3.2, sec: 4.6, row: 1.15, titleScale: 0.85 },
  themeColor: '#0c0c0e',
  qr: { dark: '#0c0c0e', light: '#f1efe9' },
  art,
  css,
};
