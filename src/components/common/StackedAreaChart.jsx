import { useMemo, useState } from "react";
import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import ChartTooltip from "./ChartTooltip";
import { InteractiveLegend } from "./ChartLegend";
import { axisProps, chartMargin, gridProps } from "./chartTheme";
import { YEARS } from "../../data/baseData";

const StackedAreaChart = ({ series, colorMap, unit }) => {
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

  const rows = YEARS.map((year, i) => ({
    year,
    ...Object.fromEntries(keys.map((key) => [key, series[key]?.[i] ?? 0]))
  }));

  const toggleKey = (key, name) => {
    setHiddenKeys((prev) => {
      const match = prev.includes(key) ? key : (name && prev.includes(name) ? name : null);
      if (match) {
        return prev.filter((k) => k !== key && k !== name);
      }
      return [...prev, key];
    });
  };

  return (
    <div className="chart_box">
      <ResponsiveContainer>
        <AreaChart data={rows} margin={chartMargin}>
          <CartesianGrid {...gridProps} />
          <XAxis dataKey="year" {...axisProps} />
          <YAxis {...axisProps} />
          <Tooltip content={<ChartTooltip unit={unit} hoveredKey={hoveredKey} />} />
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
            const isHovered = hoveredKey === key;
            const isOtherHovered = hoveredKey !== null && !isHovered;
            return (
              <Area
                key={key}
                type="monotone"
                dataKey={key}
                name={key}
                stackId="stack"
                stroke={colorMap[key]}
                strokeWidth={isHovered ? 3 : 1.5}
                fill={colorMap[key]}
                fillOpacity={isOtherHovered ? 0.20 : isHovered ? 0.88 : 0.65}
                hide={hiddenKeys.includes(key)}
                onMouseEnter={() => setHoveredKey(key)}
                onMouseLeave={() => setHoveredKey(null)}
                style={{
                  transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
                  filter: isHovered ? "drop-shadow(0 -2px 6px rgba(0,0,0,0.25))" : "none",
                  cursor: "pointer"
                }}
              />
            );
          })}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default StackedAreaChart;
