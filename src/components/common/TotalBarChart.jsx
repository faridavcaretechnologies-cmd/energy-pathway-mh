import { useState, useMemo } from "react";
import { Bar, BarChart, CartesianGrid, Cell, LabelList, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import ChartTooltip from "./ChartTooltip";
import { InteractiveLegend } from "./ChartLegend";
import { axisProps, chartMargin, gridProps } from "./chartTheme";
import { YEARS } from "../../data/baseData";
import { formatNumber } from "../../utils/format";

// Function to derive a crisp dark border color for all bars
const getDarkBorderColor = (hex) => {
  if (!hex || typeof hex !== "string") return "#047857";
  if (hex === "#10B981") return "#047857";
  if (hex === "#16A34A") return "#15803D";
  if (hex === "#F43F5E" || hex === "#DC2626") return "#BE123C";
  if (hex === "#FB923C" || hex === "#EA580C") return "#C2410C";
  if (hex === "#38BDF8" || hex === "#0284C7") return "#0284C7";

  const clean = hex.replace("#", "");
  const num = parseInt(clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean, 16);
  if (isNaN(num)) return hex;
  const amt = -35;
  const R = Math.max(0, Math.min(255, (num >> 16) + amt));
  const G = Math.max(0, Math.min(255, ((num >> 8) & 0x00ff) + amt));
  const B = Math.max(0, Math.min(255, (num & 0x0000ff) + amt));
  return "#" + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1);
};

// Custom label renderer to ensure numbers are sharp, dark, perfectly centered, and never clipped
const renderBarLabel = (props) => {
  const { x, y, width, value } = props;
  if (value === undefined || value === null || value === "" || value === 0) return null;
  return (
    <text
      x={x + width / 2}
      y={y - 9}
      fill="#1E293B"
      textAnchor="middle"
      fontSize={12}
      fontWeight={700}
      fontFamily="inherit"
    >
      {formatNumber(value)}
    </text>
  );
};

const TotalBarChart = ({ totalSeries, name, color = "#10B981", unit = "TWh" }) => {
  const [hidden, setHidden] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const rows = YEARS.map((year, i) => ({
    year,
    total: Math.round(Number(totalSeries?.[i] ?? 0))
  }));

  const borderColor = useMemo(() => getDarkBorderColor(color), [color]);
  // 32px top margin so bar numbers never hit the top of the chart box
  const margin = { ...chartMargin, top: 32 };

  return (
    <div className="chart_box">
      <ResponsiveContainer>
        <BarChart data={rows} margin={margin}>
          <CartesianGrid {...gridProps} />
          <XAxis dataKey="year" {...axisProps} />
          {/* 15% extra headroom on YAxis so numbers have plenty of breathing room */}
          <YAxis
            {...axisProps}
            domain={[0, (dataMax) => Math.ceil((dataMax * 1.15) / 100) * 100]}
          />
          <Tooltip content={<ChartTooltip unit={unit} digits={0} />} cursor={{ fill: "#F8FAFC" }} />
          <Legend
            content={
              <InteractiveLegend
                hiddenKeys={hidden ? [name] : []}
                onToggle={() => setHidden((prev) => !prev)}
              />
            }
          />
          <Bar
            dataKey="total"
            name={name}
            fill={color}
            stroke={borderColor}
            strokeWidth={1.8}
            radius={[5, 5, 0, 0]}
            maxBarSize={44}
            hide={hidden}
            isAnimationActive={true}
            animationDuration={600}
          >
            {rows.map((entry, index) => {
              const isHovered = hoveredIndex === index;
              // Progressive background: 2021 is light transparent (0.20), 2025 is darker (0.34), reaching 0.95 in 2050
              const minOpacity = 0.20;
              const maxOpacity = 0.95;
              const baseOpacity = minOpacity + (index / Math.max(1, rows.length - 1)) * (maxOpacity - minOpacity);
              const opacity = isHovered ? Math.min(1.0, baseOpacity + 0.18) : baseOpacity;

              return (
                <Cell
                  key={`cell-total-${index}`}
                  fill={color}
                  fillOpacity={opacity}
                  stroke={borderColor}
                  strokeWidth={1.8}
                  onMouseEnter={() => setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  style={{
                    transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
                    filter: isHovered ? `drop-shadow(0 4px 10px ${color}44)` : "none",
                    cursor: "pointer"
                  }}
                />
              );
            })}
            <LabelList dataKey="total" content={renderBarLabel} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TotalBarChart;
