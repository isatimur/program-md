// Structure shared by every theme: page boxes, grids, lists, the imposed sheets
// and the phone page. Themes add type, colour and ornament on top, scoped to .theme-<id>.
// Sizes use em, so shrinking the font size of a page shrinks the whole page.

export const PRINT_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#cdcec9;color:#111;font:15px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif}
.stage{display:flex;flex-direction:column;align-items:center;gap:30px;padding:28px 16px 64px}
.stage.reading{flex-direction:row;flex-wrap:wrap;justify-content:center;align-items:flex-start;gap:26px}
.guide{max-width:46em;text-align:center;color:#33352f;font-size:14px;line-height:1.5}
.guide b{font-weight:600}
.spread-wrap{display:flex;flex-direction:column;align-items:center;gap:8px}
.spread-wrap>p{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#4b4d46}
.spread{display:flex;flex:none;width:var(--sw);height:var(--ph);box-shadow:0 1px 2px rgba(0,0,0,.12),0 18px 42px rgba(0,0,0,.2)}
.page{position:relative;flex:none;width:var(--pw);height:var(--ph);overflow:hidden;font-size:calc(var(--k) * var(--scale,1) * var(--base,9.5pt));line-height:1.4;
  background:var(--paper);color:var(--ink);font-family:var(--text);overflow-wrap:anywhere;font-kerning:normal;font-variant-numeric:lining-nums}
.stage.reading .page,.stage.single .page{box-shadow:0 1px 2px rgba(0,0,0,.12),0 18px 42px rgba(0,0,0,.2)}
.page-sheet{width:var(--pw);height:var(--ph);font-size:calc(var(--k) * var(--scale,1) * var(--base,8.4pt))}
.art{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.art svg{position:absolute;inset:0;width:100%;height:100%}
.p-inner{position:absolute;inset:0;display:flex;flex-direction:column;padding:var(--pt,3.4em) var(--pout,3.8em) var(--pb,4.2em) var(--pin,4.6em)}
.page[data-side=left] .p-inner{padding-left:var(--pout,3.8em);padding-right:var(--pin,4.6em)}
.runhead{flex:none;margin-bottom:1.8em;text-align:center}
.p-main{flex:1 1 auto;min-height:0;overflow:hidden}
.folio{position:absolute;bottom:1.9em;font-variant-numeric:lining-nums}
.page[data-side=right] .folio{right:var(--pout,3.8em)}
.page[data-side=left] .folio{left:var(--pout,3.8em)}
.cover,.back{position:absolute;inset:0;display:flex;flex-direction:column;overflow:hidden}
.blk-h{font-size:1em}
.prose p+p{margin-top:.7em}
.glance{margin-bottom:1.8em}
.glance dl{display:grid;grid-template-columns:auto 1fr;gap:.55em 1.2em;margin-top:1em}
.g-row{display:contents}
.glance dt{white-space:nowrap}
.welcome,.thanks,.contents{margin-bottom:1.8em}
.welcome .prose,.thanks .prose{margin-top:.9em}
.contents ol{list-style:none;margin-top:1em}
.contents a{display:flex;align-items:baseline;gap:.6em;color:inherit;text-decoration:none;padding:.28em 0}
.c-lead{flex:1;min-width:1em;border-bottom:1px dotted currentColor;opacity:.4;transform:translateY(-.25em)}
.sec{display:block;margin:0 0 1.1em}
.sec-s{display:block}
.entry{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:1.1em;margin-bottom:1.15em;break-inside:avoid}
.entry.has-time{grid-template-columns:auto minmax(0,1fr) auto}
.e-main{min-width:0}
.e-dur,.e-time{white-space:nowrap}
.e-text{margin-top:.55em}
.e-text .stanza+.stanza{margin-top:.6em}
.e-note{margin-top:.45em}
.e-note p+p{margin-top:.5em}
.interval{display:flex;align-items:center;justify-content:space-between;gap:1em;margin:0 0 1.15em}
.group{margin-bottom:1.5em}
.g-head small{font-weight:400;opacity:.65;margin-inline-start:.6em}
.roll{list-style:none;margin-top:.8em}
.group .roll{columns:var(--cols,1);column-gap:2.2em}
.p{display:flex;flex-wrap:wrap;align-items:baseline;gap:0 .55em;break-inside:avoid;padding:.1em 0}
.p-name{order:1}
.p-lead{order:2;display:none;flex:1 1 1em;min-width:1em;align-self:end;margin-bottom:.35em}
.p-role{order:3}
.p-bio{order:4;flex-basis:100%;margin-top:.15em}
.qr{width:7.2em;height:7.2em}
.qr-svg{display:block;width:100%;height:100%}
.lines{margin-top:1.2em;height:calc(100% - 3em);background-image:linear-gradient(to bottom,transparent calc(100% - 1px),currentColor 0);background-size:100% 2.1em;opacity:.22}
.s-inner{position:absolute;inset:0;display:flex;flex-direction:column;padding:var(--spt,3.2em) var(--spx,3.4em)}
.s-cols{flex:1 1 auto;min-height:0;overflow:hidden;display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:0 2.6em;align-content:start}
.s-order,.s-side{min-width:0}
.s-foot{flex:none}
.s-foot .b-qr{display:grid;grid-template-columns:auto minmax(0,1fr);grid-template-rows:auto auto;column-gap:.9em;align-items:center;justify-items:start}
.s-foot .qr{grid-row:1/3}
.s-foot .b-url{word-break:break-all}
.s-run{max-width:55%}
.page-sheet .entry{margin-bottom:.8em}
.page-sheet .group{margin-bottom:1.1em}
.page-sheet .group .roll{columns:1}
.preview{display:flex;flex-direction:column;align-items:center;gap:14px}
.preview-pair{display:flex;gap:16px;align-items:flex-start}
.preview figcaption{font:600 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#26282c}
.preview figcaption span{color:#55584f;font-weight:400}
@media screen and (max-width:900px){.stage{padding-left:6px;padding-right:6px}}
@media print{
  html,body{background:none;width:auto;height:auto}
  .stage,.stage.reading,.stage.single{display:block;padding:0;gap:0}
  .guide,.spread-wrap>p,.preview figcaption{display:none}
  .spread-wrap{display:block}
  .spread,.stage.reading .page,.stage.single .page{box-shadow:none}
  .spread-wrap,.stage.reading .page,.stage.single .page{break-after:page;break-inside:avoid}
  .spread-wrap:last-child,.stage.reading .page:last-child,.stage.single .page:last-child{break-after:auto}
}`;

export const WEB_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-text-size-adjust:100%;scroll-behavior:smooth;scroll-padding-top:4.2rem}
body{background:#fff}
.web{background:var(--paper);color:var(--ink);font-family:var(--text);font-size:17px;line-height:1.5;overflow-wrap:anywhere;min-height:100vh}
a{color:inherit}
:focus-visible{outline:3px solid var(--accent);outline-offset:3px;border-radius:2px}
.skip{position:absolute;left:10px;top:-60px;background:var(--ink);color:var(--paper);padding:.5rem .8rem;z-index:20}
.skip:focus{top:10px}
.w-wrap{max-width:40rem;margin:0 auto;padding:0 1.15rem}
.art{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.art svg{position:absolute;inset:0;width:100%;height:100%}
.w-hero{position:relative;overflow:hidden}
.w-hero .w-wrap{position:relative;z-index:1}
.w-nav{position:sticky;top:0;z-index:10;background:var(--paper);border-bottom:1px solid var(--line)}
.w-nav ul{display:flex;gap:.4rem;list-style:none;overflow-x:auto;padding:.6rem 1.15rem;max-width:40rem;margin:0 auto;scrollbar-width:none}
.w-nav ul::-webkit-scrollbar{display:none}
.w-nav a{display:block;white-space:nowrap;text-decoration:none;padding:.35rem .8rem;border:1px solid var(--line);border-radius:99px;font-size:.88rem}
.w-sec{padding:2.2rem 0 .6rem}
.w-sec>.w-wrap>.blk-h{margin-bottom:1.1rem}
.glance dl{display:grid;grid-template-columns:auto 1fr;gap:.45rem 1.1rem}
.g-row{display:contents}
.glance dt{white-space:nowrap}
.prose p+p{margin-top:.8em}
.entry{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:1rem;padding:1rem 0;border-top:1px solid var(--line)}
.entry.has-time{grid-template-columns:auto minmax(0,1fr) auto}
.e-main{min-width:0}
.e-dur,.e-time{white-space:nowrap}
.e-more{margin-top:.6rem}
.e-more summary{cursor:pointer;display:inline-block;padding:.2rem 0;font-size:.9rem;list-style:none}
.e-more summary::-webkit-details-marker{display:none}
.e-more summary::after{content:" +"}
.e-more[open] summary::after{content:" \\2212"}
.e-more .e-text,.e-more .e-note{margin-top:.6rem}
.e-text .stanza+.stanza{margin-top:.8em}
.e-note p+p{margin-top:.5em}
.sec{padding:1.6rem 0 .4rem;border-top:1px solid var(--line)}
.sec-s{display:block}
.interval{display:flex;justify-content:space-between;gap:1rem;padding:.9rem 0;border-top:1px solid var(--line)}
.group{margin-bottom:1.8rem}
.group .blk-h{margin-bottom:.7rem}
.roll{list-style:none}
.p{display:flex;flex-wrap:wrap;align-items:baseline;gap:0 .6rem;padding:.35rem 0;border-top:1px solid var(--line)}
.p-name{order:1;font-weight:600}
.p-lead{display:none}
.p-role{order:3}
.p-bio{order:4;flex-basis:100%;margin-top:.1rem;font-size:.94rem}
.w-sponsors ul{list-style:none;display:flex;flex-wrap:wrap;gap:.4rem 1.4rem}
.w-foot{margin-top:3rem;padding:2rem 0 3.5rem;border-top:1px solid var(--line);font-size:.92rem}
.w-foot .w-wrap{display:grid;gap:.8rem}
.cal{display:inline-block;justify-self:start;padding:.55rem 1rem;border:1px solid currentColor;border-radius:.4rem;text-decoration:none;font-weight:600}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
@media print{.w-nav,.cal,.skip{display:none}}`;
