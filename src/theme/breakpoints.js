/**
 * App-wide breakpoints (also used by the MUI theme: theme.breakpoints.up/down/between).
 *
 * Device tiers:
 *   xs  0–599     All phones (320 small Android … 430 large iPhone, landscape phones)
 *   sm  600–899   Small tablets / tablets in portrait (iPad Mini, iPad 768–834)
 *   md  900–1215  Large tablets & small laptops (iPad landscape 1024, iPad Pro 1180)
 *   lg  1216–1535 Laptops (1280, 1366, 1440)
 *   xl  1536+     Desktops & large monitors (1536, 1680, 1920, 2560)
 *
 * In `sx` prefer responsive objects: { xs: …, sm: …, md: …, lg: …, xl: … }.
 * In CSS strings use the `mediaQueries` helpers below.
 */
export const breakpoints = {
  xs: 0,
  sm: 600,
  md: 900,
  lg: 1216,
  xl: 1536,
};

// MUI's "down" uses max-width minus 0.05px so ranges never overlap
const below = (px) => `${px - 0.05}px`;

export const mediaQueries = {
  // min-width (mobile-first)
  xs: `@media (min-width:${breakpoints.xs}px)`,
  sm: `@media (min-width:${breakpoints.sm}px)`,
  md: `@media (min-width:${breakpoints.md}px)`,
  lg: `@media (min-width:${breakpoints.lg}px)`,
  xl: `@media (min-width:${breakpoints.xl}px)`,
  // device ranges
  mobile: `@media (max-width:${below(breakpoints.sm)})`,
  tablet: `@media (min-width:${breakpoints.sm}px) and (max-width:${below(breakpoints.lg)})`,
  laptop: `@media (min-width:${breakpoints.lg}px) and (max-width:${below(breakpoints.xl)})`,
  desktop: `@media (min-width:${breakpoints.xl}px)`,
  // input type
  touch: '@media (hover: none) and (pointer: coarse)',
};
