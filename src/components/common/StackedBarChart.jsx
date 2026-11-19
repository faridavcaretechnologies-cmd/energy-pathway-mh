import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, LabelList, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import ChartTooltip from "./ChartTooltip";
import { InteractiveLegend } from "./ChartLegend";
import { axisProps, chartMargin, gridProps } from "./chartTheme";
import { YEARS } from "../../data/baseData";
import { formatNumber } from "../../utils/format";

const renderStackedTotalLabel = (props) => {
  const { x, y, width, value } = props;
  if (!value) return null;
  return (
    <text
      x={x + width / 2}
      y={y - 8}
      fill="#1E293B"
      textAnchor="middle"
      fontSize={11}
      fontWeight={700}
      fontFamily="inherit"
    >
      {formatNumber(value)}
    </text>
  );
};

const StackedBarChart = ({ series, colorMap, unit, showTotal = false }) => {
  const [hiddenKeys, setHiddenKeys] = useState([]);
  const [hoveredKey, setHoveredKey] = useState(null);

  // Automatically stack downward / least-growing categories at the bottom (baseline 0)
  // and upward / fastest-growing categories on top
  const keys = useMemo(() => {
    const rawKeys = Object.keys(series);
    return [...rawKeys].sort((a, b) => {
      const aArr = series[a] || [];
      const bArr = series[b] || [];
      const aDelta = (Number(aArr[aArr.length - 1]) || 0) - (Number(aArr[0]) || 0);
      const bDelta = (Number(bArr[bArr.length - 1]) || 0) - (Number(bArr[0]) || 0);
      return aDelta - bDelta;
    });
  }, [series]);

  const visibleKeys = keys.filter((k) => !hiddenKeys.includes(k));
  const topKey = visibleKeys[visibleKeys.length - 1];

  const rows = YEARS.map((year, i) => {
    const row = { year };
    let total = 0;
    keys.forEach((key) => {
      const val = Number(series[key]?.[i] ?? 0);
      row[key] = val;
      if (!hiddenKeys.includes(key)) {
        total += val;
      }
    });
    row._total = Math.round(total);
    return row;
  });

  const toggleKey = (key, name) => {
    setHiddenKeys((prev) => {
      const match = prev.includes(key) ? key : (name && prev.includes(name) ? name : null);
      if (match) {
        return prev.filter((k) => k !== key && k !== name);
      }
      return [...prev, key];
    });
  };

  const margin = showTotal ? { ...chartMargin, top: 28 } : chartMargin;

  return (
    <div className="chart_box">
      <ResponsiveContainer>
        <BarChart data={rows} margin={margin}>
          <CartesianGrid {...gridProps} />
          <XAxis dataKey="year" {...axisProps} />
          <YAxis
            {...axisProps}
            domain={showTotal ? [0, (dataMax) => Math.ceil((dataMax * 1.15) / 100) * 100] : [0, "auto"]}
          />
          <Tooltip content={<ChartTooltip unit={unit} hoveredKey={hoveredKey} />} cursor={{ fill: "#F4F6F8" }} />
          <Legend
            content={
              <InteractiveLegend
                hiddenKeys={hiddenKeys}
                onToggle={toggleKey}
                hoveredKey={hoveredKey}
                onHover={(k) => setHoveredKey(k)}
                onLeave={() => setHoveredKey(null)}
              />
            }
          />
          {keys.map((key) => {
            const isTop = showTotal && key === topKey;
            const isHovered = hoveredKey === key;
            const isOtherHovered = hoveredKey !== null && !isHovered;
            return (
              <Bar
                key={key}
                dataKey={key}
                name={key}
                stackId="stack"
                fill={colorMap[key]}
                maxBarSize={34}
                hide={hiddenKeys.includes(key)}
                onMouseEnter={() => setHoveredKey(key)}
                onMouseLeave={() => setHoveredKey(null)}
                isAnimationActive={true}
                animationDuration={600}
              >
                {rows.map((entry, index) => (
                  <Cell
                    key={`cell-${key}-${index}`}
                    fill={colorMap[key]}
                    fillOpacity={isOtherHovered ? 0.22 : isHovered ? 0.90 : 0.70}
                    stroke={colorMap[key]}
                    strokeWidth={isHovered ? 2 : 1}
                    style={{
                      transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
                      filter: isHovered ? "brightness(1.08) drop-shadow(0 2px 6px rgba(0,0,0,0.2))" : "none",
                      cursor: "pointer"
                    }}
                  />
                ))}
                {isTop && (
                  <LabelList
                    dataKey="_total"
                    content={renderStackedTotalLabel}
                  />
                )}
              </Bar>
            );
          })}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default StackedBarChart;
