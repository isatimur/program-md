// Theatre playbill: black stage, red velvet curtains, a fat display face and dot-leader cast lists.
import { scope } from './scope.mjs';

const stage = (spot = true) => `<svg viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice">
<defs>
<linearGradient id="pbv" x1="0" x2="1"><stop offset="0" stop-color="#5a0a12"/><stop offset=".5" stop-color="#b3121f"/><stop offset="1" stop-color="#4a0710"/></linearGradient>
<pattern id="pbs" width="5" height="10" patternUnits="userSpaceOnUse"><rect width="5" height="10" fill="url(#pbv)"/></pattern>
<linearGradient id="pbl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3d6" stop-opacity=".5"/><stop offset="1" stop-color="#fff3d6" stop-opacity="0"/></linearGradient>
<linearGradient id="pbd" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".4" stop-color="#000" stop-opacity="0"/></linearGradient>
</defs>
${spot ? '<path d="M44 0h12L88 132H12z" fill="url(#pbl)"/>' : ''}
<path d="M0 0h25C22 40 14 92 7 140H0z" fill="url(#pbs)"/><path d="M0 0h25C22 40 14 92 7 140H0z" fill="url(#pbd)"/>
<g transform="translate(100 0) scale(-1 1)"><path d="M0 0h25C22 40 14 92 7 140H0z" fill="url(#pbs)"/><path d="M0 0h25C22 40 14 92 7 140H0z" fill="url(#pbd)"/></g>
<path d="M0 0h100v7q-6.25 5-12.5 0t-12.5 0-12.5 0-12.5 0-12.5 0-12.5 0-12.5 0-12.5 0z" fill="#8c0f1b"/>
<path d="M0 7q6.25 5 12.5 0t12.5 0 12.5 0 12.5 0 12.5 0 12.5 0 12.5 0 12.5 0" fill="none" stroke="#e8b64a" stroke-width=".5"/>
<rect y="132" width="100" height="8" fill="#1a1411"/><path d="M0 132h100" stroke="#e8b64a" stroke-width=".25"/>
</svg>`;

const css = scope('playbill', `
.T{--paper:#fcfbf8;--ink:#15130f;--muted:#5a564e;--accent:#b3121f;--gold:#e8b64a;--line:#d9d4c8;--black:#0d0c0b;
  --display:"Abril Fatface","Playfair Display",Georgia,serif;--label:"Oswald","Arial Narrow",Impact,sans-serif;--text:"Libre Baskerville","Baskerville",Georgia,serif;--base:8.9pt;--cols:1}
.T .page-cover,.T .page-back{background:radial-gradient(ellipse at 50% 0,#2a2522 0,#0d0c0b 70%);color:#fff7e6}
.T .cover{align-items:center;justify-content:center;text-align:center;padding:9em 6.6em 8em;z-index:1}
.T .c-kind{font-family:var(--label);font-weight:500;letter-spacing:.42em;text-transform:uppercase;color:var(--gold);font-size:.95em;margin-bottom:1.6em}
.T .c-title{font-family:var(--display);font-weight:400;font-size:3.7em;line-height:.98;color:#fff7e6;text-wrap:balance;text-shadow:0 .04em 0 #5a0a12,0 .08em .5em rgba(0,0,0,.6)}
.T .c-sub{font-family:var(--text);font-style:italic;font-size:1.15em;margin-top:1.1em;color:#f0dcc0}
.T .c-meta{margin-top:2.4em;display:grid;gap:.3em;font-family:var(--label);letter-spacing:.2em;text-transform:uppercase;font-size:.98em;background:rgba(13,12,11,.7);padding:.7em 1.2em;border-top:1px solid var(--gold);border-bottom:1px solid var(--gold)}
.T .c-date{color:#fff7e6}
.T .c-venue{color:var(--gold)}
.T .c-org{position:absolute;bottom:2.2em;left:0;right:0;font-family:var(--label);letter-spacing:.3em;text-transform:uppercase;font-size:.8em;color:#e8d9bb}
.T .back{align-items:center;justify-content:center;gap:2em;text-align:center;padding:5em 6.4em 4em;z-index:1}
.T .b-sponsors{background:rgba(13,12,11,.78);padding:1em 1.6em;border:1px solid var(--gold)}
.T .b-sponsors h2{font-family:var(--label);font-weight:500;letter-spacing:.34em;text-transform:uppercase;color:var(--gold);font-size:.95em}
.T .b-sponsors ul{list-style:none;margin-top:.7em;display:grid;gap:.25em;font-style:italic}
.T .b-qr{display:grid;justify-items:center;gap:.6em;background:rgba(13,12,11,.78);padding:1em 1.6em}
.T .qr{padding:.6em;background:#fff7e6;width:8em;height:8em}
.T .b-qr-cap,.T .b-foot{font-family:var(--label);letter-spacing:.22em;text-transform:uppercase;font-size:.82em;color:var(--gold)}
.T .b-url{font-size:.8em;color:#e8d9bb}
.T .b-foot{display:grid;gap:.2em;background:rgba(13,12,11,.78);padding:.6em 1.2em;color:#e8d9bb}
.T .runhead{font-family:var(--label);font-weight:500;letter-spacing:.32em;text-transform:uppercase;font-size:.78em;text-align:left;color:var(--accent);border-bottom:3px solid var(--ink);padding-bottom:.6em}
.T .folio{font-family:var(--label);font-size:.9em;font-weight:600;color:var(--ink)}
.T .blk-h{font-family:var(--label);font-weight:600;letter-spacing:.26em;text-transform:uppercase;font-size:.92em;background:var(--black);color:#fff7e6;padding:.45em .9em;display:block}
.T .blk-h small{color:var(--gold)}
.T .glance dt{font-family:var(--label);font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:var(--accent);font-size:.9em}
.T .contents a{font-family:var(--text)}
.T .c-n{font-family:var(--label);font-weight:600}
.T .welcome .prose,.T .thanks .prose{font-size:.98em}
.T .welcome .prose p:first-child::first-letter{font-family:var(--display);font-size:3.2em;float:left;line-height:.85;padding:.06em .1em 0 0;color:var(--accent)}
.T .sec{margin:1.6em 0 1.2em;border-bottom:3px solid var(--ink);padding-bottom:.35em}
.T .sec-t{font-family:var(--display);font-size:2.5em;line-height:1;color:var(--accent)}
.T .sec-s{font-family:var(--label);letter-spacing:.2em;text-transform:uppercase;font-size:.85em;margin-top:.5em;color:var(--ink)}
.T .entry{margin-bottom:1.35em;padding-bottom:1.1em;border-bottom:1px solid var(--line)}
.T .e-kind{font-family:var(--label);font-weight:600;letter-spacing:.28em;text-transform:uppercase;font-size:.78em;color:var(--accent)}
.T .e-time{font-family:var(--label);font-weight:600;color:var(--accent);padding-top:.25em}
.T .e-title{font-family:var(--display);font-weight:400;font-size:1.55em;line-height:1.1;text-wrap:balance}
.T .e-sub{font-style:italic;color:var(--muted);margin-top:.2em}
.T .e-by{font-family:var(--label);letter-spacing:.14em;text-transform:uppercase;font-size:.85em;margin-top:.3em;color:var(--muted)}
.T .e-perf{font-style:italic;margin-top:.2em}
.T .e-dur{font-family:var(--label);font-weight:500;letter-spacing:.1em;text-transform:uppercase;font-size:.82em;color:var(--muted);padding-top:.5em}
.T .e-note{font-size:.93em;color:#2c2923}
.T .e-text{font-style:italic;font-size:.95em}
.T .interval{background:var(--black);color:#fff7e6;justify-content:center;padding:.55em 1em;font-family:var(--label);letter-spacing:.4em;text-transform:uppercase;font-weight:500;margin:1.4em 0 1.5em}
.T .interval .i-dur{color:var(--gold);letter-spacing:.12em}
.T .group{margin-bottom:1.6em}
.T .roll{margin-top:.9em}
.T .p-lead{display:block;border-bottom:2px dotted #b9b2a1}
.T .p-role{order:1;font-family:var(--label);font-weight:500;letter-spacing:.12em;text-transform:uppercase;font-size:.88em;color:var(--accent)}
.T .p-name{order:3;font-weight:700}
.T .p-bio{font-style:italic;font-size:.88em;color:var(--muted)}
.T .p{padding:.22em 0}
.T .lines{color:var(--ink)}
.T .cover-sheet{display:block;background:var(--black);color:#fff7e6;margin:-3.2em -3.4em 1.4em;padding:2.2em 3.4em 1.5em;border-bottom:5px solid var(--accent)}
.T .cover-sheet .c-kind{margin-bottom:.8em}
.T .cover-sheet .c-title{font-size:3em;text-align:left}
.T .cover-sheet .c-sub{margin-top:.5em}
.T .cover-sheet .c-meta{display:flex;flex-wrap:wrap;gap:.4em 1.6em;background:none;border:0;padding:0;margin-top:1em}
.T .cover-sheet .c-org{position:static;text-align:left;margin-top:.8em}
.T .page-sheet{--base:8.6pt}
.T .page-sheet .p{padding:.05em 0}
.T .page-sheet .group{margin-bottom:.8em}
.T .page-sheet .roll{margin-top:.5em}
.T .page-sheet .blk-h{padding:.3em .8em}
.T .cover-sheet .c-title{font-size:2.5em}
.T .cover-sheet{padding-top:1.6em;padding-bottom:1.1em;margin-bottom:1.1em}
.T .page-sheet .sec{margin:1em 0 .8em}
.T .page-sheet .sec-t{font-size:1.7em}
.T .page-sheet .e-title{font-size:1.25em}
.T .page-sheet .entry{margin-bottom:.8em;padding-bottom:.7em}
.T .page-sheet .b-sponsors{background:none;border:0;padding:0}
.T .page-sheet .b-sponsors ul{display:flex;flex-wrap:wrap;gap:.2em 1.2em}
.T .page-sheet .b-sponsors h2{color:var(--accent)}
.T .s-foot{display:flex;align-items:flex-end;justify-content:space-between;gap:1.4em;border-top:3px solid var(--ink);padding-top:.8em;margin-top:.8em;font-family:var(--label);letter-spacing:.1em;text-transform:uppercase;font-size:.85em}
.T .s-foot .qr{width:5em;height:5em;padding:0;background:none}
.T .s-foot .b-qr{background:none;padding:0}
.T .s-foot .b-qr-cap{color:var(--accent)}
.T .s-foot .b-url{color:var(--muted)}
.T .w-hero{background:radial-gradient(ellipse at 50% 0,#2a2522 0,#0d0c0b 70%);color:#fff7e6;text-align:center;padding:4.5rem 0 3.2rem;min-height:26rem}
.T .web-cover{display:grid;grid-template-columns:minmax(0,1fr);justify-items:center}
.T .w-hero .c-title{font-size:clamp(2.6rem,13vw,3.8rem)}
.T .w-hero .c-meta{font-size:.9rem}
.T .w-hero .c-run{margin-top:1.4rem;font-family:var(--label);letter-spacing:.12em;text-transform:uppercase;font-size:.85rem;color:var(--gold)}
.T .w-nav a{font-family:var(--label);letter-spacing:.16em;text-transform:uppercase;font-size:.82rem;border-radius:0;border-color:var(--ink)}
.T .w-sec .blk-h{margin-bottom:.4rem}
.T.web .e-title{font-size:1.45rem}
.T .w-foot .cal{border-radius:0;font-family:var(--label);letter-spacing:.2em;text-transform:uppercase}
`);

export default {
  id: 'playbill',
  label: 'Theatre playbill',
  mood: 'Black stage, red velvet and a fat display face; cast lists with dot leaders.',
  fonts: ['Abril+Fatface', 'Oswald:wght@400;500;600', 'Libre+Baskerville:ital,wght@0,400;0,700;1,400'],
  metrics: { cpl: 62, density: 1.0, gap: 1.6, cols: 1, head: 3.1, sec: 6.4, titleScale: 1.1, row: 1.25 },
  themeColor: '#0d0c0b',
  qr: { dark: '#0d0c0b', light: '#fff7e6' },
  art: (which) => (which === 'cover' || which === 'web' ? stage(true) : which === 'back' ? stage(false) : ''),
  css,
};
