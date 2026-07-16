/**
 * Retro 8-bit theme — shared palette, fonts, and component helpers.
 */

export const PX = "'Press Start 2P', monospace";

export const C = {
  bg: "#1a1c2c",
  surface: "#262b44",
  border: "#3a4466",
  text: "#f4f4f4",
  dim: "#8b9bb4",
  green: "#38b764",
  red: "#e43b44",
  yellow: "#f7d358",
  blue: "#3978a8",
  cyan: "#41a6f6",
  pink: "#e84a98",
  orange: "#f77622",
  purple: "#b55088",
  darkGreen: "#257953",
};

// Per-roadmap colors — cycles if more than entries
export const ROADMAP_COLORS = [
  C.yellow, C.green, C.cyan, C.pink, C.orange,
  C.purple, C.red, C.blue, "#a0e060", "#f0a0d0",
  "#60d0d0", "#d0a060", "#a080e0",
];

export function roadmapColor(index) {
  return ROADMAP_COLORS[index % ROADMAP_COLORS.length];
}

export function pixBtn(color) {
  return {
    fontFamily: PX,
    fontSize: 8,
    padding: "6px 12px",
    background: color,
    color: "#fff",
    border: "none",
    cursor: "pointer",
    boxShadow: `2px 2px 0px rgba(0,0,0,0.4), inset -1px -1px 0px rgba(0,0,0,0.2), inset 1px 1px 0px rgba(255,255,255,0.1)`,
    transition: "all 0.1s",
    textTransform: "uppercase",
    imageRendering: "pixelated",
  };
}

export function pixInput(extra = {}) {
  return {
    fontFamily: PX,
    fontSize: 7,
    padding: "6px 8px",
    background: C.bg,
    color: C.text,
    border: `2px solid ${C.border}`,
    outline: "none",
    ...extra,
  };
}

export function pixelBoxStyle(color = C.border) {
  return {
    background: C.surface,
    border: `3px solid ${color}`,
    padding: 16,
    position: "relative",
    imageRendering: "pixelated",
    boxShadow: `4px 4px 0px ${C.bg}, inset -2px -2px 0px rgba(0,0,0,0.3), inset 2px 2px 0px rgba(255,255,255,0.05)`,
  };
}
