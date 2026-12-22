import { formatNumber } from "../../utils/format";
import { CHART_THEME } from "./chartTheme";

const ChartTooltip = ({
  active,
  payload,
  label,
  unit = "",
  digits = 1,
  hoveredKey = null,
  showTotal = true,
  orderedKeys = null,
  colorResolver = null
}) => {
  if (!active || !payload || !payload.length) return null;

  let items = payload.filter(
    (item) =>
      !item.hide &&
      item.value !== undefined &&
      item.value !== null &&
      item.dataKey !== "_total"
  );

  // Deduplicate entries by dataKey (useful when invisible Recharts helpers pair with visual layers)
  const seen = new Set();
  items = items.filter((item) => {
    const id = String(item.dataKey ?? item.name);
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });

  if (orderedKeys && orderedKeys.length) {
    const orderMap = new Map(orderedKeys.map((k, idx) => [k, idx]));
    items.sort((a, b) => {
      const ai = orderMap.has(a.dataKey) ? orderMap.get(a.dataKey) : -1;
      const bi = orderMap.has(b.dataKey) ? orderMap.get(b.dataKey) : -1;
      // Display top-most sector first in tooltip (matches visual stack order!)
      return bi - ai;
    });
  }

  if (!items.length) return null;

  const total = items.reduce((sum, item) => sum + (Number(item.value) || 0), 0);

  return (
    <div
      style={{
        backgroundColor: CHART_THEME.tooltipBackground,
        border: `1px solid ${CHART_THEME.tooltipBorder}`,
        borderRadius: `${CHART_THEME.tooltipRadius}px`,
        boxShadow: CHART_THEME.tooltipShadow,
        fontFamily: CHART_THEME.fontFamily,
        padding: "10px 13px",
        fontSize: "12px",
        minWidth: "165px"
      }}
    >
      <p
        className="mb-1.5 border-b border-[#F1F5F9] pb-1 text-[12px] font-bold"
        style={{ color: CHART_THEME.textPrimary }}
      >
        {label}
      </p>
      <div className="space-y-1">
        {items.map((item) => {
          const key = item.dataKey ?? item.name;
          const isHighlighted =
            hoveredKey !== null &&
            (key === hoveredKey || item.name === hoveredKey);
          const resolvedColor =
            (colorResolver && colorResolver(key)) ||
            (item.color && item.color !== "transparent" ? item.color : null) ||
            (item.fill && item.fill !== "transparent" ? item.fill : null) ||
            "#078BE5";

          return (
            <div
              key={String(key)}
              className="flex items-center justify-between gap-4 rounded-[5px] px-1.5 py-0.5 transition-colors"
              style={{
                backgroundColor: isHighlighted ? "#F1F5F9" : "transparent"
              }}
            >
              <span
                className="flex items-center gap-2 font-medium"
                style={{ color: isHighlighted ? CHART_THEME.textPrimary : "#475569" }}
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-[3px]"
                  style={{ backgroundColor: resolvedColor }}
                />
                <span className={isHighlighted ? "font-bold" : ""}>{item.name}</span>
              </span>
              <span
                className="tabular-nums font-bold"
                style={{ color: CHART_THEME.textPrimary }}
              >
                {formatNumber(item.value, digits)}
                {unit ? <span className="ml-1 font-medium text-[#64748B]">{unit}</span> : null}
              </span>
            </div>
          );
        })}
      </div>
      {showTotal && items.length > 1 && (
        <div
          className="mt-2 flex items-center justify-between gap-4 border-t border-[#E2E8F0] pt-1.5 text-[12px] font-bold"
          style={{ color: CHART_THEME.textPrimary }}
        >
          <span>Total</span>
          <span className="tabular-nums">
            {formatNumber(total, digits)}
            {unit ? <span className="ml-1 font-semibold text-[#64748B]">{unit}</span> : null}
          </span>
        </div>
      )}
    </div>
  );
};

export default ChartTooltip;
