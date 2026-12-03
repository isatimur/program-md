// Booklet imposition for saddle-stitch printing.
//
// Fold a stack of sheets in half and staple the fold. The page count must be a
// multiple of 4, because each sheet carries four pages: two on the front, two on the back.
// Print the sheets double-sided, flipping on the short edge.
//
// Left-to-right booklet with N pages, sheet i counted from 0 on the outside:
//   front: [N - 2i, 2i + 1]      back: [2i + 2, N - 2i - 1]
// Right-to-left booklets (Arabic, Hebrew) bind on the right, so each pair swaps.

/** The next page count that a saddle-stitch booklet can have: a multiple of 4, at least 4. */
export function bookletPageCount(n) {
  return Math.max(4, Math.ceil(n / 4) * 4);
}

/** Sheets for a booklet of n pages. Each sheet lists [left, right] page numbers for both sides. */
export function imposition(n, { rtl = false } = {}) {
  if (!Number.isInteger(n) || n < 4 || n % 4 !== 0) throw new Error(`a saddle-stitch booklet needs a page count that is a multiple of 4, not ${n}`);
  const sheets = [];
  for (let i = 0; i < n / 4; i++) {
    const front = [n - 2 * i, 2 * i + 1];
    const back = [2 * i + 2, n - 2 * i - 1];
    sheets.push({ sheet: i + 1, front: rtl ? [...front].reverse() : front, back: rtl ? [...back].reverse() : back });
  }
  return sheets;
}
