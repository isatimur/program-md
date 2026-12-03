// Memorial order of service: calm and dignified. Pale stone and sage, light serif type, a low sun on the horizon.
import { scope } from './scope.mjs';

const dawn = (strong = true) => `<svg viewBox="0 0 100 140" preserveAspectRatio="xMidYMax slice">
<defs>
<linearGradient id="mds" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8f9f7"/><stop offset=".62" stop-color="#e9eeec"/><stop offset="1" stop-color="#c3d2ce"/></linearGradient>
<radialGradient id="mdg" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffffff" stop-opacity=".95"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
</defs>
<rect width="100" height="140" fill="url(#mds)"/>
<circle cx="50" cy="112" r="${strong ? 40 : 30}" fill="url(#mdg)"/>
<circle cx="50" cy="112" r="${strong ? 9 : 7}" fill="#f4f1e6" opacity=".95"/>
<path d="M0 112h100" stroke="#8fa8a2" stroke-width=".18"/>
<path d="M0 112h100V140H0z" fill="#b6c8c3" opacity=".55"/>
</svg>`;

const css = scope('memorial', `
.T{--paper:#fafaf8;--ink:#2a3135;--muted:#68757a;--accent:#5f7c76;--line:#d9dfdc;
  --display:"Spectral","Georgia",serif;--label:"Jost","Helvetica Neue",Arial,sans-serif;--text:"Spectral","Georgia",serif;--base:10.2pt;--cols:1}
.T .page-cover,.T .page-back{background:#f4f6f4;color:var(--ink)}
.T .cover{align-items:center;justify-content:flex-start;text-align:center;padding:9em 5em 0;z-index:1}
.T .c-kind{font-family:var(--label);font-weight:400;letter-spacing:.42em;text-transform:uppercase;font-size:.78em;color:var(--accent)}
.T .c-title{margin-top:2.4em;font-family:var(--display);font-weight:300;font-size:3em;line-height:1.12;color:var(--ink);text-wrap:balance}
.T .c-title::after{content:"";display:block;width:2.4em;height:1px;background:var(--accent);margin:1.1em auto 0}
.T .c-sub{margin-top:1em;font-style:italic;font-weight:300;font-size:1.35em;color:#46525a}
.T .c-meta{position:absolute;left:0;right:0;bottom:7.6em;display:grid;gap:.25em;font-family:var(--label);font-weight:400;letter-spacing:.2em;text-transform:uppercase;font-size:.78em;color:#3d4a50}
.T .c-venue{color:var(--accent)}
.T .c-org{position:absolute;left:0;right:0;bottom:2.6em;font-style:italic;font-size:.9em;color:#51615f}
.T .back{align-items:center;justify-content:flex-start;gap:2em;text-align:center;padding:6em 5em 3em;z-index:1}
.T .b-sponsors h2,.T .b-qr-cap{font-family:var(--label);font-weight:400;letter-spacing:.32em;text-transform:uppercase;font-size:.72em;color:var(--accent)}
.T .b-sponsors ul{list-style:none;margin-top:.8em;display:grid;gap:.3em;font-style:italic}
.T .b-qr{display:grid;justify-items:center;gap:.6em}
.T .qr{width:7.4em;height:7.4em;padding:.4em;background:#fff}
.T .b-url{font-size:.82em;color:var(--muted)}
.T .b-foot{position:absolute;left:0;right:0;bottom:2.6em;font-style:italic;font-size:.88em;color:#51615f;display:grid;gap:.15em}
.T .runhead{font-family:var(--label);font-weight:400;letter-spacing:.32em;text-transform:uppercase;font-size:.66em;color:var(--muted)}
.T .page[data-side] .folio{left:0;right:0;text-align:center;font-style:italic;color:var(--muted);font-size:.85em;bottom:1.8em}
.T .blk-h{text-align:center;font-family:var(--label);font-weight:400;letter-spacing:.34em;text-transform:uppercase;font-size:.78em;color:var(--accent)}
.T .blk-h::after{content:"";display:block;width:.35em;height:.35em;border-radius:50%;background:var(--accent);margin:1em auto 0;opacity:.7}
.T .glance dl{justify-content:center}
.T .glance dt{font-family:var(--label);font-weight:400;letter-spacing:.2em;text-transform:uppercase;font-size:.72em;color:var(--accent);text-align:end;align-self:center}
.T .contents a{justify-content:center;gap:1em}
.T .c-lead{display:none}
.T .c-n{font-style:italic;color:var(--muted)}
.T .welcome .prose,.T .thanks .prose{text-align:center;font-weight:300;font-size:1.04em;line-height:1.55}
.T .sec{text-align:center;margin:2em 0 1.5em}
.T .sec-t{font-family:var(--label);font-weight:400;letter-spacing:.34em;text-transform:uppercase;font-size:.9em;color:var(--accent)}
.T .sec-s{font-style:italic;color:var(--muted);margin-top:.4em;font-size:.95em}
.T .entry{grid-template-columns:minmax(0,1fr);text-align:center;margin-bottom:2.1em}
.T .e-main{display:flex;flex-direction:column;align-items:center}
.T .e-kind{order:-2;font-family:var(--label);font-weight:400;letter-spacing:.34em;text-transform:uppercase;font-size:.7em;color:var(--accent);margin-bottom:.5em}
.T .e-title{font-weight:300;font-size:1.55em;line-height:1.2;text-wrap:balance}
.T .e-sub{font-style:italic;color:var(--muted)}
.T .e-by{font-style:italic;color:var(--muted);margin-top:.2em}
.T .e-perf{color:#46525a;margin-top:.3em;font-size:.95em}
.T .e-dur,.T .e-time{display:none}
.T .e-note{text-align:center;font-weight:300;font-size:.97em;max-width:28em;margin:.8em auto 0}
.T .e-text{text-align:center;font-style:italic;font-weight:300;line-height:1.6;margin-top:.9em;color:#363f44}
.T .interval{justify-content:center;margin:1.8em 0;color:var(--accent);font-family:var(--label);font-weight:400;letter-spacing:.3em;text-transform:uppercase;font-size:.72em}
.T .interval::before,.T .interval::after{content:"";width:3em;height:1px;background:var(--line)}
.T .group{text-align:center}
.T .roll{margin-top:1.2em}
.T .p{justify-content:center;flex-direction:column;align-items:center;gap:0;padding:.35em 0}
.T .p-name{font-size:1.06em}
.T .p-role{font-style:italic;color:var(--muted);font-size:.9em}
.T .p-bio{font-weight:300;font-size:.9em;color:#46525a;text-align:center;max-width:26em}
.T .group-crew .p{flex-direction:row;justify-content:center;gap:.6em}
.T .group-crew .p-role{order:1;font-style:normal;font-family:var(--label);letter-spacing:.16em;text-transform:uppercase;font-size:.7em;align-self:center}
.T .group-crew .p-name{order:2}
.T .lines{color:var(--ink);opacity:.18}
.T .cover-sheet{display:block;text-align:center;border-bottom:1px solid var(--line);padding-bottom:1.3em;margin-bottom:1.4em}
.T .cover-sheet .c-title{font-size:2.5em;margin-top:.9em}
.T .cover-sheet .c-title::after{margin-top:.6em}
.T .cover-sheet .c-meta{position:static;margin-top:1.3em;display:flex;gap:1.6em;justify-content:center;flex-wrap:wrap}
.T .cover-sheet .c-org{position:static;margin-top:.8em}
.T .page-sheet{--base:8.8pt}
.T .page-sheet .p{flex-direction:row;justify-content:center;gap:.6em;padding:.05em 0}
.T .page-sheet .roll{margin-top:.6em}
.T .page-sheet .blk-h::after{margin-top:.5em}
.T .page-sheet .cover-sheet .c-title{font-size:2em;margin-top:.6em}
.T .page-sheet .cover-sheet .c-kind{margin:0}
.T .page-sheet .cover-sheet{padding-bottom:.9em;margin-bottom:1em}
.T .page-sheet .entry{margin-bottom:.8em}
.T .page-sheet .sec{margin:1em 0 .8em}
.T .page-sheet .e-title{font-size:1.3em}
.T .page-sheet .group{margin-bottom:.7em}
.T .page-sheet .e-title{font-size:1.2em}
.T .page-sheet .b-sponsors ul{display:flex;flex-wrap:wrap;justify-content:center;gap:.1em 1.2em}
.T .s-foot{display:flex;align-items:flex-end;justify-content:space-between;gap:1.4em;border-top:1px solid var(--line);padding-top:.9em;margin-top:.8em;font-style:italic;color:var(--muted)}
.T .s-foot .qr{width:4.8em;height:4.8em;padding:0;background:none}
.T .s-foot .b-qr{text-align:start}
.T .w-hero{background:linear-gradient(#f8f9f7,#e9eeec 70%,#c3d2ce);text-align:center;padding:5rem 0 9rem}
.T .glance dd{text-align:start}
.T .web-cover{display:grid;grid-template-columns:minmax(0,1fr);justify-items:center}
.T .w-hero .c-title{font-size:clamp(2.3rem,10vw,3rem);margin-top:1.6rem}
.T .w-hero .c-meta{position:static;margin-top:2rem;font-size:.74rem}
.T .w-hero .c-run{margin-top:1.2rem;font-style:italic;color:var(--muted);font-size:.92rem}
.T .w-nav a{font-family:var(--label);letter-spacing:.16em;text-transform:uppercase;font-size:.7rem;color:var(--accent)}
.T .w-sec{text-align:center}
.T.web .entry{border-top:0;padding:1.2rem 0}
.T.web .e-title{font-size:1.45rem}
.T .e-more summary{color:var(--accent);font-family:var(--label);letter-spacing:.2em;text-transform:uppercase;font-size:.7rem}
.T .p{border-top:0}
.T .sec,.T .interval{border-top:0}
.T .w-sponsors ul{justify-content:center}
.T .w-foot{text-align:center}
.T .w-foot .cal{justify-self:center;color:var(--accent);font-family:var(--label);letter-spacing:.2em;text-transform:uppercase;font-size:.72rem}
`);

export default {
  id: 'memorial',
  label: 'Memorial service',
  mood: 'Pale stone and sage, light serif type, a low sun on the horizon. Quiet and dignified.',
  fonts: ['Spectral:ital,wght@0,300;0,400;1,300;1,400', 'Jost:wght@400'],
  metrics: { cpl: 66, density: 1.2, gap: 2.4, cols: 1, head: 3.6, sec: 5.4, row: 1.5 },
  themeColor: '#e9eeec',
  qr: { dark: '#2a3135', light: '#ffffff' },
  art: (which) => (which === 'cover' || which === 'web' ? dawn(true) : which === 'back' ? dawn(false) : ''),
  css,
};
