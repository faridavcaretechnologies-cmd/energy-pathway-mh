// Centralized design tokens for the 2.5D Energy Calculator chart suite.
// Derived from the finalized chart reference designs.

export const CHART_THEME = {
  background: "#FFFFFF",
  textPrimary: "#10284B",
  textSecondary: "#64748B",
  grid: "#E2E8F0",
  axis: "#CBD5E1",
  cardBorder: "#E2E8F0",
  cardRadius: 12,
  tooltipBackground: "#FFFFFF",
  tooltipBorder: "#E2E8F0",
  tooltipRadius: 10,
  tooltipShadow: "0 8px 24px rgba(16, 40, 75, 0.12)",
  legendShadow: "0 2px 8px rgba(16, 40, 75, 0.06)",
  pillShadow: "0 3px 10px rgba(16, 40, 75, 0.10)",
  fontFamily: "Manrope, system-ui, -apple-system, sans-serif",
  animationDuration: 420
};

export const TOTAL_DEMAND_THEME = {
  front: "#078BE5",
  frontTop: "#149AF5",
  frontBottom: "#067ED1",
  top: "#39B5FF",
  topLight: "#66C8FF",
  topDark: "#24A5F5",
  side: "#0561AD",
  sideTop: "#0972C8",
  sideBottom: "#044F90",
  highlight: "#8BD6FF",
  shadow: "rgba(5, 97, 173, 0.15)",
  shadowStrong: "rgba(5, 97, 173, 0.24)"
};

export const SECTOR_PALETTES = {
  Cooking: {
    front: "#FFC928",
    frontTop: "#FFD552",
    frontBottom: "#F4B914",
    top: "#FFE174",
    topLight: "#FFEEA3",
    side: "#D9A313",
    sideTop: "#E8B11E",
    sideBottom: "#BF8D0A",
    highlight: "#FFF2BC"
  },
  Buildings: {
    front: "#23BCEB",
    frontTop: "#49CAF1",
    frontBottom: "#14ABD9",
    top: "#75DCFA",
    topLight: "#A6EBFE",
    side: "#078BB7",
    sideTop: "#109CC9",
    sideBottom: "#05769D",
    highlight: "#BDF1FE"
  },
  Agriculture: {
    front: "#84CC36",
    frontTop: "#9AD952",
    frontBottom: "#72B826",
    top: "#B1E96A",
    topLight: "#CAF394",
    side: "#55991B",
    sideTop: "#64AD24",
    sideBottom: "#458013",
    highlight: "#D6F6AA"
  },
  Transport: {
    front: "#9561E9",
    frontTop: "#A97CF0",
    frontBottom: "#824CD9",
    top: "#BA95FF",
    topLight: "#D1B8FF",
    side: "#6639B5",
    sideTop: "#7748C7",
    sideBottom: "#532B9B",
    highlight: "#DFCCFF"
  },
  Industry: {
    front: "#FF9328",
    frontTop: "#FFA952",
    frontBottom: "#F27E0E",
    top: "#FFBD75",
    topLight: "#FFD4A3",
    side: "#CF6510",
    sideTop: "#E0751B",
    sideBottom: "#B55408",
    highlight: "#FFDFB8"
  },
  "Miscellaneous Electricity": {
    front: "#64748B",
    frontTop: "#7C8BA1",
    frontBottom: "#526278",
    top: "#94A3B8",
    topLight: "#B0BDD0",
    side: "#475569",
    sideTop: "#556478",
    sideBottom: "#384556",
    highlight: "#CBD5E1"
  }
};

// Bottom-to-top stacking order aligned with the reference images
export const DEMAND_SECTOR_ORDER = [
  "Miscellaneous Electricity",
  "Cooking",
  "Buildings",
  "Agriculture",
  "Transport",
  "Industry"
];

export const ELECTRICITY_SECTOR_ORDER = [
  "Cooking",
  "Buildings",
  "Agriculture",
  "Transport",
  "Industry"
];

export const EMISSIONS_LINE_THEME = {
  line: "#078BE5",
  markerBorder: "#078BE5",
  markerCenter: "#FFFFFF",
  gradientTop: "rgba(7, 139, 229, 0.40)",
  gradientBottom: "rgba(7, 139, 229, 0.02)",
  label: "#10284B",
  activeShadow: "rgba(7, 139, 229, 0.28)"
};

export const AXIS_STYLE = {
  tick: {
    fontSize: 12,
    fill: CHART_THEME.textPrimary,
    fontWeight: 600,
    fontFamily: CHART_THEME.fontFamily
  },
  yTick: {
    fontSize: 12,
    fill: CHART_THEME.textPrimary,
    fontWeight: 600,
    fontFamily: CHART_THEME.fontFamily
  },
  tickLine: false,
  axisLine: {
    stroke: CHART_THEME.axis,
    strokeWidth: 1.5
  }
};

export const GRID_STYLE = {
  stroke: CHART_THEME.grid,
  strokeDasharray: "4 4",
  vertical: false
};
