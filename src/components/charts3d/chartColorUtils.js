import { useEffect, useState } from "react";
import { SECTOR_PALETTES, TOTAL_DEMAND_THEME } from "./chartTheme";

export const sanitizeId = (value) =>
  String(value || "chart").replace(/[^a-zA-Z0-9_-]/g, "_");

export const getSectorPalette = (key) => {
  if (!key) return TOTAL_DEMAND_THEME;
  if (SECTOR_PALETTES[key]) return SECTOR_PALETTES[key];
  const lower = String(key).toLowerCase();
  const match = Object.keys(SECTOR_PALETTES).find(
    (k) => k.toLowerCase() === lower
  );
  return match ? SECTOR_PALETTES[match] : TOTAL_DEMAND_THEME;
};

// Responsive extrusion depth: 10–16px horizontally on desktop, proportionally smaller on narrow viewports
export const getBarExtrusion = (barWidth = 48, chartWidth = 800) => {
  const maxByChart = chartWidth < 460 ? 8 : chartWidth < 720 ? 11 : 15;
  const dx = Math.round(Math.max(5, Math.min(maxByChart, barWidth * 0.28)));
  const dy = Math.round(Math.max(4, dx * 0.64));
  return { dx, dy };
};

export const getAreaExtrusion = (chartWidth = 600) => {
  const dx = Math.round(Math.max(10, Math.min(20, chartWidth * 0.03)));
  const dy = Math.round(Math.max(7, dx * 0.72));
  return { dx, dy };
};

// Rounded front face for single 3D bar (supports positive and negative heights cleanly)
export const buildRoundedRectPath = (x, y, width, height, radius = 4) => {
  const w = Math.max(0, width);
  const h = Math.max(0, height);
  if (w === 0 || h === 0) return "";
  const r = Math.max(0, Math.min(radius, w / 2, h / 2));
  return [
    `M ${x + r} ${y}`,
    `L ${x + w - r} ${y}`,
    `Q ${x + w} ${y} ${x + w} ${y + r}`,
    `L ${x + w} ${y + h - r}`,
    `Q ${x + w} ${y + h} ${x + w - r} ${y + h}`,
    `L ${x + r} ${y + h}`,
    `Q ${x} ${y + h} ${x} ${y + h - r}`,
    `L ${x} ${y + r}`,
    `Q ${x} ${y} ${x + r} ${y}`,
    "Z"
  ].join(" ");
};

// Front face for a stacked bar segment (optionally rounded only on bottom/top outer corners)
export const buildSegmentFrontPath = (
  x,
  y,
  width,
  height,
  { roundTop = false, roundBottom = false, radius = 3 } = {}
) => {
  const w = Math.max(0, width);
  const h = Math.max(0, height);
  if (w === 0 || h === 0) return "";
  const r = Math.max(0, Math.min(radius, w / 2, h / 2));
  const rt = roundTop ? r : 0;
  const rb = roundBottom ? r : 0;
  return [
    `M ${x + rt} ${y}`,
    `L ${x + w - rt} ${y}`,
    rt ? `Q ${x + w} ${y} ${x + w} ${y + rt}` : `L ${x + w} ${y}`,
    `L ${x + w} ${y + h - rb}`,
    rb ? `Q ${x + w} ${y + h} ${x + w - rb} ${y + h}` : `L ${x + w} ${y + h}`,
    `L ${x + rb} ${y + h}`,
    rb ? `Q ${x} ${y + h} ${x} ${y + h - rb}` : `L ${x} ${y + h}`,
    `L ${x} ${y + rt}`,
    rt ? `Q ${x} ${y} ${x + rt} ${y}` : `L ${x} ${y}`,
    "Z"
  ].join(" ");
};

// Extruded top face of a 3D prism with soft corner rounding on front & back outer corners
export const buildTopFacePath = (x, y, width, dx, dy, radius = 3) => {
  const r = Math.max(0, Math.min(radius, width * 0.12, dx * 0.35, dy * 0.45));
  if (r <= 0.2) {
    return [
      `M ${x} ${y}`,
      `L ${x + dx} ${y - dy}`,
      `L ${x + width + dx} ${y - dy}`,
      `L ${x + width} ${y}`,
      "Z"
    ].join(" ");
  }
  const len = Math.hypot(dx, dy) || 1;
  const ux = (dx / len) * r;
  const uy = (-dy / len) * r;
  return [
    `M ${x + ux} ${y + uy}`,
    `L ${x + dx - ux} ${y - dy - uy}`,
    `Q ${x + dx} ${y - dy} ${x + dx + r} ${y - dy}`,
    `L ${x + width + dx - r} ${y - dy}`,
    `Q ${x + width + dx} ${y - dy} ${x + width + dx - ux} ${y - dy - uy}`,
    `L ${x + width} ${y}`,
    `L ${x + r} ${y}`,
    `Q ${x} ${y} ${x + ux} ${y + uy}`,
    "Z"
  ].join(" ");
};

// Extruded right-side face of a 3D prism (watertight edge-to-edge vertically)
export const buildSideFacePath = (
  x,
  y,
  width,
  height,
  dx,
  dy,
  { roundBottom = false, roundTop = false, radius = 2.5 } = {}
) => {
  const h = Math.max(0, height);
  if (h === 0) return "";
  const xR = x + width;
  const xBack = xR + dx;
  const yBackTop = y - dy;
  const yBackBottom = y + h - dy;
  const r = roundBottom ? Math.min(radius, h * 0.25, dx * 0.35) : 0;
  const rt = roundTop ? Math.min(radius, h * 0.25, dx * 0.35) : 0;

  if (!r && !rt) {
    return [
      `M ${xR} ${y}`,
      `L ${xBack} ${yBackTop}`,
      `L ${xBack} ${yBackBottom}`,
      `L ${xR} ${y + h}`,
      "Z"
    ].join(" ");
  }

  return [
    `M ${xR} ${y}`,
    `L ${xBack - rt * 0.4} ${yBackTop + rt * 0.2}`,
    rt ? `Q ${xBack} ${yBackTop} ${xBack} ${yBackTop + rt}` : `L ${xBack} ${yBackTop}`,
    `L ${xBack} ${yBackBottom - r}`,
    r
      ? `Q ${xBack} ${yBackBottom} ${xBack - r * 0.8} ${yBackBottom + r * 0.5}`
      : `L ${xBack} ${yBackBottom}`,
    `L ${xR} ${y + h}`,
    "Z"
  ].join(" ");
};

// Fritsch-Carlson monotone cubic Hermite spline (matches Recharts type="monotone" without overshooting)
export const computeMonotoneTangents = (points) => {
  const n = points.length;
  if (n < 2) return [];
  const d = [];
  const m = new Array(n).fill(0);

  for (let i = 0; i < n - 1; i++) {
    const dx = points[i + 1].x - points[i].x;
    d.push(dx === 0 ? 0 : (points[i + 1].y - points[i].y) / dx);
  }

  m[0] = d[0];
  m[n - 1] = d[n - 2];

  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] === 0 || d[i] === 0 || Math.sign(d[i - 1]) !== Math.sign(d[i])) {
      m[i] = 0;
    } else {
      m[i] = (d[i - 1] + d[i]) / 2;
    }
  }

  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) {
      m[i] = 0;
      m[i + 1] = 0;
    } else {
      const a = m[i] / d[i];
      const b = m[i + 1] / d[i];
      const s = a * a + b * b;
      if (s > 9) {
        const t = 3 / Math.sqrt(s);
        m[i] = t * a * d[i];
        m[i + 1] = t * b * d[i];
      }
    }
  }

  return m;
};

// Returns SVG path segments (C x1 y1, x2 y2, x y) along points in given direction
export const buildMonotoneSegments = (points) => {
  const n = points.length;
  if (n < 2) return "";
  const m = computeMonotoneTangents(points);
  const parts = [];
  for (let i = 0; i < n - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const h = (p1.x - p0.x) / 3;
    const cp1x = p0.x + h;
    const cp1y = p0.y + m[i] * h;
    const cp2x = p1.x - h;
    const cp2y = p1.y - m[i + 1] * h;
    parts.push(`C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`);
  }
  return parts.join(" ");
};

export const buildMonotoneLinePath = (points) => {
  if (!points || points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  return `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)} ${buildMonotoneSegments(points)}`;
};

export const buildMonotoneBandPath = (topPoints, bottomPoints) => {
  if (!topPoints || topPoints.length < 2 || !bottomPoints || bottomPoints.length < 2) {
    return "";
  }
  const topCmd = buildMonotoneSegments(topPoints);
  const revBottom = [...bottomPoints].reverse();
  const bottomCmd = buildMonotoneSegments(revBottom);
  const lastBottom = revBottom[0];
  return [
    `M ${topPoints[0].x.toFixed(2)} ${topPoints[0].y.toFixed(2)}`,
    topCmd,
    `L ${lastBottom.x.toFixed(2)} ${lastBottom.y.toFixed(2)}`,
    bottomCmd,
    "Z"
  ].join(" ");
};

// Computes a clean rounded upper Y-axis domain with extra headroom for labels/3D top faces
export const computeNiceUpperBound = (dataMax, headroom = 1.2) => {
  if (!Number.isFinite(dataMax) || dataMax <= 0) return 100;
  const target = dataMax * headroom;
  const magnitude = Math.pow(10, Math.floor(Math.log10(target)));
  const normalized = target / magnitude;
  let step;
  if (normalized <= 1.2) step = 0.2;
  else if (normalized <= 2) step = 0.4;
  else if (normalized <= 4) step = 0.5;
  else if (normalized <= 8) step = 1;
  else step = 2;
  const interval = step * magnitude;
  return Math.ceil(target / interval) * interval;
};

// Generates clean tick values guaranteeing ticks[0] <= min and ticks[last] >= max
export const computeTicks = (min, max, targetCount = 5) => {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return [0, 1];
  const safeMax = max <= min ? min + 1 : max;
  const span = safeMax - min;
  const rawStep = span / Math.max(1, targetCount - 1);
  const mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const norm = rawStep / mag;
  let nice = 1;
  if (norm <= 1) nice = 1;
  else if (norm <= 2) nice = 2;
  else if (norm <= 2.5) nice = 2.5;
  else if (norm <= 5) nice = 5;
  else nice = 10;
  const step = nice * mag;
  const start = Math.floor(min / step) * step;
  const end = Math.ceil(safeMax / step) * step;
  const ticks = [];
  for (let v = start; v <= end + step * 0.01; v += step) {
    ticks.push(Number(v.toFixed(6)));
  }
  return ticks.length >= 2 ? ticks : [start, end];
};

export const usePrefersReducedMotion = () => {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const handler = (e) => setReduced(e.matches);
    if (mq.addEventListener) {
      mq.addEventListener("change", handler);
      return () => mq.removeEventListener("change", handler);
    }
    mq.addListener(handler);
    return () => mq.removeListener(handler);
  }, []);
  return reduced;
};

export const formatCompactTick = (val) => {
  if (!Number.isFinite(val)) return "";
  if (Math.abs(val) >= 1000) return Math.round(val).toLocaleString("en-IN");
  if (Number.isInteger(val)) return String(val);
  return val.toFixed(1);
};
