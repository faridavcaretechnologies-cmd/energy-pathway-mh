import { useId } from "react";

// One rounded silhouette clips all three faces, avoiding square protruding caps.
export default function GlossyPrism({ x, y, width: w, height: h, dx, dy, palette: p, groundShadow = true }) {
  const id = `prism${useId().replace(/:/g, "")}`;
  const r = Math.min(14, w * 0.16, h * 0.3);
  // Round the projected silhouette with tangent-aligned corners, avoiding a stepped shoulder.
  const vertices = [
    [x, y], [x + dx, y - dy], [x + w + dx, y - dy],
    [x + w + dx, y + h - dy], [x + w, y + h], [x, y + h]
  ];
  const outline = vertices.map(([px, py], i) => {
    const a = vertices[(i + vertices.length - 1) % vertices.length];
    const b = vertices[(i + 1) % vertices.length];
    const da = Math.hypot(a[0] - px, a[1] - py);
    const db = Math.hypot(b[0] - px, b[1] - py);
    const radius = Math.min(r, da * 0.45, db * 0.45);
    const ax = px + (a[0] - px) * radius / da;
    const ay = py + (a[1] - py) * radius / da;
    const bx = px + (b[0] - px) * radius / db;
    const by = py + (b[1] - py) * radius / db;
    return `${i ? "L" : "M"} ${ax} ${ay} Q ${px} ${py} ${bx} ${by}`;
  }).join(" ") + " Z";
  const bevel = Math.min(5, h * 0.12);
  return (
    <g>
      <defs>
        <clipPath id={`${id}clip`}><path d={outline} /></clipPath>
        <linearGradient id={`${id}front`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor={p.frontTop} /><stop offset="0.18" stopColor={p.front} />
          <stop offset="0.48" stopColor={p.front} /><stop offset="0.9" stopColor={p.frontBottom} />
          <stop offset="1" stopColor={p.frontBottom} />
        </linearGradient>
        <linearGradient id={`${id}top`} gradientUnits="userSpaceOnUse" x1={x} y1={y-dy} x2={x} y2={y+bevel}>
          <stop stopColor={p.top} />
          <stop offset="0.55" stopColor={p.topLight} />
          <stop offset="0.73" stopColor={p.topLight} />
          <stop offset="0.8" stopColor={p.highlight} />
          <stop offset="0.88" stopColor={p.frontTop} />
          <stop offset="1" stopColor={p.frontTop} />
        </linearGradient>
        <linearGradient id={`${id}sideBlend`} gradientUnits="userSpaceOnUse" x1={x+w-r} y1={y} x2={x+w+dx} y2={y}>
          <stop stopColor={p.side} stopOpacity="0" />
          <stop offset="0.2" stopColor={p.side} stopOpacity="0.12" />
          <stop offset="0.48" stopColor={p.side} stopOpacity="0.7" />
          <stop offset="0.75" stopColor={p.side} stopOpacity="0.96" />
          <stop offset="1" stopColor={p.sideBottom} />
        </linearGradient>
        <filter id={`${id}shadow`} x="-50%" y="-100%" width="220%" height="300%"><feGaussianBlur stdDeviation="5" /></filter>
      </defs>
      {groundShadow && <ellipse cx={x+w*0.64+dx} cy={y+h+3} rx={w*0.65} ry={7} fill="#153d65" opacity="0.28" filter={`url(#${id}shadow)`} />}
      <g clipPath={`url(#${id}clip)`}>
        <path d={outline} fill={`url(#${id}front)`} />
        {/* One cap surface and one narrow rolled edge share the same fill. */}
        <path d={`M ${x-2} ${y+bevel} H ${x+w-r*0.5}
          Q ${x+w} ${y+bevel} ${x+w+3} ${y-1}
          L ${x+w+dx+2} ${y-dy-2} H ${x-2} Z`} fill={`url(#${id}top)`} />
        {/* Shade the whole silhouette continuously; no separate vertical strip. */}
        <path d={outline} fill={`url(#${id}sideBlend)`} />
      </g>
      <path d={outline} fill="none" stroke={p.side} strokeWidth="0.5" opacity="0.22" />
    </g>
  );
}
