// Theme CSS is written with `.T` as a stand-in for the theme's own class.
// scope() swaps it for `.theme-<id>`, so no rule can leak into another theme.

export function scope(id, css) {
  return css.replace(/\.T(?![\w-])/g, `.theme-${id}`).replace(/\n\s*\n/g, '\n').trim();
}
