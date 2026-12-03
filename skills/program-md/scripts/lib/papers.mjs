// Paper sizes in millimetres.
// A booklet is printed on landscape sheets, two pages side by side, folded in half:
//   a4     A4 sheet (297 x 210) folds to A5 pages (148.5 x 210)
//   letter Letter sheet (11 x 8.5 in) folds to half-letter pages (5.5 x 8.5 in)
// The single-sheet programme is one portrait A4 or Letter page.

export const PAPERS = {
  a4: { label: 'A4', pageLabel: 'A5', sheetW: 297, sheetH: 210, pageW: 148.5, pageH: 210, portraitW: 210, portraitH: 297 },
  letter: { label: 'US Letter', pageLabel: 'half-letter', sheetW: 279.4, sheetH: 215.9, pageW: 139.7, pageH: 215.9, portraitW: 215.9, portraitH: 279.4 },
};
export const PAPER_IDS = Object.keys(PAPERS);
export const DEFAULT_PAPER = 'a4';
