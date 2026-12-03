// Classical concert hall: midnight blue, antique gold, Garamond type, centred entries.
import { scope } from './scope.mjs';

const fan = (rays, arcs, stroke = '#b8934a') => {
  const lines = [];
  for (let a = -84; a <= 84; a += rays) {
    const r = (a * Math.PI) / 180;
    lines.push(`<line x1="50" y1="140" x2="${(50 + 190 * Math.sin(r)).toFixed(2)}" y2="${(140 - 190 * Math.cos(r)).toFixed(2)}"/>`);
  }
  const circles = arcs.map((r) => `<circle cx="50" cy="140" r="${r}"/>`).join('');
  return `<svg viewBox="0 0 100 140" preserveAspectRatio="xMidYMax slice" fill="none" stroke="${stroke}" stroke-width=".14"><g opacity=".34">${lines.join('')}</g><g opacity=".6" stroke-width=".2">${circles}</g></svg>`;
};

const css = scope('concert', `
.T{--paper:#fbfaf6;--ink:#1b2238;--muted:#5d6477;--accent:#8a6a2c;--gold:#b8934a;--navy:#111a33;--ivory:#f6efe0;--line:#d8d1bf;
  --display:"Cormorant Garamond","Cormorant",Georgia,"Times New Roman",serif;--text:"EB Garamond","Cormorant Garamond",Georgia,"Times New Roman",serif;--base:10.4pt;--cols:2}
.T .page-cover,.T .page-back{background:radial-gradient(ellipse at 50% 0,#1f2c57 0,#111a33 62%,#0b1126 100%);color:var(--ivory)}
.T .page-cover::before,.T .page-back::before{content:"";position:absolute;inset:1.5em;border:1px solid var(--gold);z-index:2;pointer-events:none}
.T .page-cover::after,.T .page-back::after{content:"";position:absolute;inset:2em;border:.5px solid rgba(184,147,74,.55);z-index:2;pointer-events:none}
.T .cover{align-items:center;justify-content:center;text-align:center;padding:5em 4.4em 6em;z-index:1}
.T .cover::before{content:"";position:absolute;inset:14% 6% 20%;background:radial-gradient(ellipse at 50% 50%,rgba(14,22,45,.92) 0,rgba(14,22,45,.7) 45%,rgba(14,22,45,0) 72%);z-index:-1}
.T .c-kind,.T .c-venue,.T .c-org{font-variant:all-small-caps;letter-spacing:.34em;text-transform:lowercase}
.T .c-kind{color:var(--gold);font-size:1.02em;margin-bottom:2.2em}
.T .c-title{font-family:var(--display);font-style:italic;font-weight:500;font-size:3.3em;line-height:1.02;color:var(--ivory);letter-spacing:-.005em;text-wrap:balance}
.T .c-title::after{content:"";display:block;width:9em;height:1px;margin:.55em auto 0;background:linear-gradient(90deg,transparent,var(--gold),transparent)}
.T .c-sub{font-family:var(--display);font-style:italic;font-size:1.45em;margin-top:.9em;color:#e4d9bf}
.T .c-meta{margin-top:3em;display:grid;gap:.35em}
.T .c-date{font-variant:all-small-caps;letter-spacing:.24em;text-transform:lowercase;color:var(--ivory);font-size:1.05em}
.T .c-venue{color:var(--gold);font-size:.98em}
.T .c-org{position:absolute;bottom:4.4em;left:0;right:0;color:#b9b3a1;font-size:.9em}
.T .back{align-items:center;justify-content:center;gap:2.4em;text-align:center;padding:4.6em 4em;z-index:1}
.T .b-sponsors h2{color:var(--gold);font-variant:all-small-caps;letter-spacing:.34em;text-transform:lowercase;font-size:1em;font-weight:600}
.T .b-sponsors ul{list-style:none;margin-top:1em;display:grid;gap:.35em;font-style:italic;font-size:1.05em;color:var(--ivory)}
.T .b-qr{display:grid;justify-items:center;gap:.7em}
.T .qr{padding:.7em;background:var(--ivory);width:8.6em;height:8.6em}
.T .b-qr-cap{font-variant:all-small-caps;letter-spacing:.22em;text-transform:lowercase;color:var(--gold);font-size:.9em}
.T .b-url{font-size:.85em;color:#cfc7b2;letter-spacing:.03em}
.T .b-foot{display:grid;gap:.25em;font-variant:all-small-caps;letter-spacing:.2em;text-transform:lowercase;font-size:.88em;color:#b9b3a1}
.T .runhead{font-variant:all-small-caps;letter-spacing:.26em;text-transform:lowercase;font-size:.84em;color:var(--accent);border-bottom:1px solid var(--line);padding-bottom:.9em}
.T .folio{font-style:italic;font-size:.9em;color:var(--muted);font-variant-numeric:oldstyle-nums}
.T .blk-h{display:flex;align-items:center;gap:1em;justify-content:center;font-family:var(--display);font-variant:all-small-caps;letter-spacing:.3em;text-transform:lowercase;font-size:1.08em;font-weight:600;color:var(--accent)}
.T .blk-h::before,.T .blk-h::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,transparent,var(--gold))}
.T .blk-h::after{transform:scaleX(-1)}
.T .glance dt{font-variant:all-small-caps;letter-spacing:.2em;text-transform:lowercase;color:var(--accent);text-align:end}
.T .glance dd{font-size:1.02em}
.T .contents a{font-size:1.04em}
.T .c-n{font-variant-numeric:oldstyle-nums;font-style:italic}
.T .welcome .prose,.T .thanks .prose{font-size:1.02em;text-align:center;font-style:italic}
.T .sec{text-align:center;margin:1.5em 0 1.3em}
.T .sec::before{content:"";display:block;width:.5em;height:.5em;margin:0 auto .7em;background:var(--gold);transform:rotate(45deg)}
.T .sec-t{font-family:var(--display);font-style:italic;font-size:1.9em;font-weight:500;line-height:1.1;color:var(--ink)}
.T .sec-s{font-variant:all-small-caps;letter-spacing:.24em;text-transform:lowercase;color:var(--accent);margin-top:.5em;font-size:.95em}
.T .entry{grid-template-columns:minmax(0,1fr);text-align:center;margin-bottom:1.5em}
.T .e-main{display:flex;flex-direction:column;align-items:center}
.T .e-kind{order:-3;font-variant:all-small-caps;letter-spacing:.3em;text-transform:lowercase;color:var(--accent);font-size:.88em;margin-bottom:.15em}
.T .e-time{color:var(--accent);font-variant:all-small-caps;letter-spacing:.2em;text-transform:lowercase;margin-bottom:.15em}
.T .e-by{order:-2;font-variant:all-small-caps;letter-spacing:.24em;text-transform:lowercase;color:var(--accent);font-size:.98em}
.T .e-title{font-family:var(--display);font-style:italic;font-weight:500;font-size:1.62em;line-height:1.1;color:var(--ink);text-wrap:balance}
.T .e-sub{font-style:italic;color:var(--muted);margin-top:.15em}
.T .e-perf{font-style:italic;color:var(--muted);margin-top:.3em;font-size:.97em}
.T .e-dur{font-size:.88em;color:var(--muted);font-style:italic;margin-top:.25em}
.T .e-note{text-align:center;font-size:.95em;max-width:27em;margin-inline:auto;hyphens:auto;color:#2a3047;margin-top:.7em}
.T .e-text{text-align:left;font-style:italic;font-size:.97em;display:inline-block;align-self:center;color:#2a3047}
.T .interval{margin:1.6em 0 1.7em;color:var(--accent);font-variant:all-small-caps;letter-spacing:.3em;text-transform:lowercase;font-size:1.02em}
.T .interval::before,.T .interval::after{content:"";flex:1;height:1px;background:var(--gold)}
.T .interval .i-dur{font-style:italic;text-transform:none;letter-spacing:.04em;font-variant:normal;color:var(--muted)}
.T .p-lead{display:block;border-bottom:1px dotted #aaa38e}
.T .p-name{font-size:1.02em}
.T .p-role{font-style:italic;color:var(--muted);font-size:.95em}
.T .p-bio{font-style:italic;font-size:.9em;color:#3b4258}
.T .group-crew .roll{columns:1}
.T .group-crew .p-role{order:1;font-style:normal;font-variant:all-small-caps;letter-spacing:.14em;text-transform:lowercase;color:var(--accent)}
.T .group-crew .p-name{order:3}
.T .lines{color:var(--ink)}
.T .cover-sheet{display:block;text-align:center;border-bottom:1px solid var(--gold);padding-bottom:1.3em;margin-bottom:1.6em;box-shadow:0 3px 0 -2px var(--paper),0 4px 0 -2px var(--gold)}
.T .cover-sheet .c-kind{color:var(--accent);margin-bottom:.8em}
.T .cover-sheet .c-title{color:var(--ink);font-size:3.1em}
.T .cover-sheet .c-title::after{display:none}
.T .cover-sheet .c-sub{color:var(--muted)}
.T .cover-sheet .c-meta{margin-top:1.1em;display:flex;gap:1.4em;justify-content:center;flex-wrap:wrap}
.T .cover-sheet .c-date{color:var(--ink)}
.T .cover-sheet .c-venue{color:var(--accent)}
.T .cover-sheet .c-org{position:static;color:var(--muted);margin-top:.7em}
.T .page-sheet{--base:8.8pt}
.T .page-sheet .b-sponsors h2{color:var(--accent)}
.T .page-sheet .b-sponsors ul{list-style:none;display:flex;flex-wrap:wrap;gap:.2em 1.2em;margin-top:.6em;font-style:italic;color:var(--ink)}
.T .page-sheet .sec{margin:.9em 0 .8em}
.T .page-sheet .sec::before{display:none}
.T .page-sheet .sec-t{font-size:1.45em}
.T .page-sheet .e-title{font-size:1.28em}
.T .page-sheet .entry{margin-bottom:.9em}
.T .page-sheet .roll{margin-top:.45em}
.T .page-sheet .group{margin-bottom:.9em}
.T .page-sheet .p{padding:0}
.T .page-sheet .thanks .prose{font-size:.95em}
.T .cover-sheet .c-title{font-size:2.5em}
.T .s-foot{display:flex;align-items:flex-end;justify-content:space-between;gap:1.4em;border-top:1px solid var(--line);padding-top:.9em;margin-top:.8em;font-style:italic;color:var(--muted)}
.T .s-foot .qr{width:5.2em;height:5.2em;padding:0;background:none}
.T .s-foot .b-qr{text-align:start}
.T .s-foot .b-qr-cap{color:var(--accent)}
.T .s-foot .b-url{color:var(--muted);display:block}
.T .w-hero{background:radial-gradient(ellipse at 50% 0,#1f2c57 0,#111a33 70%);color:var(--ivory);text-align:center;padding:4rem 0 3.4rem}
.T .w-hero .web-cover{background:radial-gradient(ellipse at 50% 55%,rgba(14,22,45,.88) 0,rgba(14,22,45,.55) 50%,rgba(14,22,45,0) 75%)}
.T .web-cover{display:grid;grid-template-columns:minmax(0,1fr);justify-items:center;text-align:center}
.T .w-hero .c-date{letter-spacing:.14em;font-size:.95rem}
.T .w-hero .c-kind{color:var(--gold);font-size:1rem;margin-bottom:1.6rem}
.T .w-hero .c-title{font-size:clamp(2.5rem,12vw,3.6rem)}
.T .w-hero .c-meta{margin-top:2rem}
.T .w-hero .c-run{margin-top:1.6rem;font-style:italic;color:#cfc7b2;font-size:.95rem}
.T .w-nav a{border-color:var(--line);color:var(--accent);font-variant:all-small-caps;letter-spacing:.14em;text-transform:lowercase;font-size:1rem}
.T .w-sec .blk-h{font-size:1.15rem}
.T.web .e-title{font-size:1.5rem}
.T .w-foot{text-align:center}
.T .w-foot .cal{justify-self:center;color:var(--accent);font-variant:all-small-caps;letter-spacing:.2em;text-transform:lowercase}
`);

export default {
  id: 'concert',
  label: 'Concert hall',
  mood: 'Midnight blue and antique gold, Garamond type, centred programme.',
  fonts: ['Cormorant+Garamond:ital,wght@0,500;0,600;1,500;1,600', 'EB+Garamond:ital,wght@0,400;0,500;1,400'],
  metrics: { cpl: 72, density: 1.02, gap: 1.9, cols: 2, head: 3, sec: 6.4 },
  themeColor: '#111a33',
  qr: { dark: '#111a33', light: '#f6efe0' },
  art: (which) => (which === 'cover' ? fan(4, [18, 32, 46, 60, 74]) : which === 'back' ? fan(7, [22, 40, 58]) : which === 'web' ? fan(5, [16, 30, 44, 58]) : ''),
  css,
};
