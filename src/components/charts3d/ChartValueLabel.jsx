import { CHART_THEME } from "./chartTheme";

// Rounded SVG callout pill with downward pointer arrow (used above stacked bars, line points, and area endpoints)
export const ChartCalloutPill = ({
  x,
  y,
  valueText,
  unitText = "",
  active = false,
  activeColor = "#078BE5",
  filterId,
  compact = false,
  pointer = true
}) => {
  if (!Number.isFinite(x) || !Number.isFinite(y) || !valueText) return null;

  const fontSize = compact ? 10 : 11.5;
  const unitFontSize = compact ? 8.5 : 10;
  const charWidth = compact ? 6.1 : 6.8;
  const unitCharWidth = compact ? 5.0 : 5.7;
  const textW =
    valueText.length * charWidth +
    (unitText ? unitText.length * unitCharWidth + 4 : 0);
  const padX = compact ? 7 : 10;
  const pillW = Math.max(compact ? 36 : 44, Math.ceil(textW + padX * 2));
  const pillH = compact ? 20 : 24;
  const rx = compact ? 6 : 8;
  const pointerH = pointer ? (compact ? 4 : 5) : 0;
  const pillX = x - pillW / 2;
  const pillY = y - pillH - pointerH;

  return (
    <g
      style={{
        pointerEvents: "none",
        transition: "transform 220ms ease"
      }}
    >
      <g filter={filterId ? `url(#${filterId})` : undefined}>
        <rect
          x={pillX}
          y={pillY}
          width={pillW}
          height={pillH}
          rx={rx}
          ry={rx}
          fill="#FFFFFF"
          stroke={active ? activeColor : "#E2E8F0"}
          strokeWidth={active ? 1.5 : 1}
        />
        {pointer && (
          <path
            d={`M ${x - 4.5} ${pillY + pillH - 0.8} L ${x} ${
              pillY + pillH + pointerH
            } L ${x + 4.5} ${pillY + pillH - 0.8} Z`}
            fill="#FFFFFF"
            stroke={active ? activeColor : "#E2E8F0"}
            strokeWidth={active ? 1.5 : 1}
            strokeLinejoin="round"
          />
        )}
        {pointer && (
          <rect
            x={x - 5}
            y={pillY + pillH - 2}
            width={10}
            height={2.5}
            fill="#FFFFFF"
          />
        )}
      </g>
      <text
        x={x}
        y={pillY + pillH / 2 + (compact ? 3.5 : 4)}
        textAnchor="middle"
        fontFamily={CHART_THEME.fontFamily}
        fontSize={fontSize}
        fontWeight={800}
        fill={CHART_THEME.textPrimary}
      >
        {valueText}
        {unitText && (
          <tspan
            fontSize={unitFontSize}
            fontWeight={600}
            fill={CHART_THEME.textPrimary}
            dx={3}
          >
            {unitText}
          </tspan>
        )}
      </text>
    </g>
  );
};

// Crisp bare bold label directly above single-color 3D columns
export const ChartBareValueLabel = ({
  x,
  y,
  valueText,
  active = false,
  compact = false
}) => {
  if (!Number.isFinite(x) || !Number.isFinite(y) || !valueText) return null;
  return (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      fontFamily={CHART_THEME.fontFamily}
      fontSize={compact ? 10.5 : 13}
      fontWeight={800}
      fill={active ? "#0561AD" : CHART_THEME.textPrimary}
      style={{ pointerEvents: "none" }}
    >
      {valueText}
    </text>
  );
};

export default ChartCalloutPill;
