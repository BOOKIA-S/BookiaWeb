// Line icon from the shared set (iconSet.js). Decorative: the text next to it says what it is.
export function Icon({ icon: Glyph, className = 'h-5 w-5', strong = false }) {
  if (!Glyph) return null;
  return (
    <Glyph
      aria-hidden="true"
      focusable="false"
      className={`shrink-0 ${className}`}
      strokeWidth={strong ? 2.25 : 1.75}
    />
  );
}
