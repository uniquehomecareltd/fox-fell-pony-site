/**
 * Semantic design tokens for the Fox Fell mobile app.
 *
 * Derived from the sibling web artifact (artifacts/pony-riding/src/index.css)
 * so both apps share the same warm, earthy equestrian identity:
 * deep forest greens, warm amber, soft cream surfaces.
 */

const colors = {
  light: {
    // Legacy aliases (kept for backward compatibility)
    text: "#1a3225",
    tint: "#264a36",

    // Core surfaces
    background: "#f9f7f4",
    foreground: "#1a3225",

    // Cards / elevated surfaces
    card: "#fffefc",
    cardForeground: "#1a3225",

    // Primary action color — deep forest green
    primary: "#264a36",
    primaryForeground: "#f9f7f4",

    // Secondary / accent — warm amber
    secondary: "#c37b22",
    secondaryForeground: "#ffffff",

    // Amber alias for clarity at call sites
    amber: "#c37b22",

    // Muted / subdued elements
    muted: "#eceae4",
    mutedForeground: "#5c7065",

    // Accent highlights
    accent: "#e9e7e2",
    accentForeground: "#1a3225",

    // Destructive
    destructive: "#b82e2e",
    destructiveForeground: "#f9f7f4",

    // Borders and inputs
    border: "#dcd9d3",
    input: "#dcd9d3",

    // Dark sidebar tone (used for hero/branding surfaces)
    forest: "#1a2a21",
  },

  // Border radius (in px). Matches web --radius: 0.25rem (4px).
  radius: 6,
};

export default colors;
