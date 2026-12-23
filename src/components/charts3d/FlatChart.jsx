import { useState } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, LabelList, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import ChartLegend from "./ChartLegend";
import ChartTooltip from "./ChartTooltip";
import { AXIS_STYLE, GRID_STYLE, TOTAL_DEMAND_THEME } from "./chartTheme";
import { getSectorPalette, formatCompactTick } from "./chartColorUtils";
import { YEARS } from "../../data/baseData";

export default function FlatChart({ kind, series, name, sectorOrder = [], unit = "TWh", yAxisLabel }) {
  const [hidden, setHidden] = useState([]);
  const [width, setWidth] = useState(900);
  const stacked = kind === "stackedBar" || kind === "area";
  const keys = stacked
    ? [...Object.keys(series || {}).filter(key => !sectorOrder.includes(key)), ...sectorOrder.filter(key => key in (series || {}))]
    : [name];
  const visibleKeys = keys.filter(key => !hidden.includes(key));
  const color = key => stacked ? getSectorPalette(key).front : TOTAL_DEMAND_THEME.front;
  const rows = YEARS.map((year, i) => {
    const row = { year };
    keys.forEach(key => {
      const value = stacked ? series?.[key]?.[i] : series?.[i];
      row[key] = value == null || !Number.isFinite(Number(value)) ? 0 : Number(value);
    });
    return row;
  });
  const compact = width < 520;
  const Chart = kind === "line" ? LineChart : kind === "area" ? AreaChart : BarChart;
  return (
    <div>
      <div style={{ height: compact ? 290 : 410 }}>
        <ResponsiveContainer width="100%" height="100%" onResize={setWidth}>
          <Chart data={rows} margin={{ top: 32, right: 28, left: compact ? 0 : 12, bottom: 8 }} barCategoryGap="28%">
            <CartesianGrid {...GRID_STYLE} />
            <XAxis dataKey="year" tick={AXIS_STYLE.tick} tickLine={false} axisLine={AXIS_STYLE.axisLine} dy={6} />
            <YAxis width={compact ? 44 : 62} tick={AXIS_STYLE.yTick} tickLine={false} axisLine={AXIS_STYLE.axisLine}
              tickFormatter={formatCompactTick} domain={[0, "auto"]}
              label={compact ? undefined : { value: yAxisLabel, angle: -90, position: "insideLeft", style: { textAnchor: "middle", fill: "#10284B", fontSize: 12 } }} />
            <Tooltip content={<ChartTooltip unit={unit} digits={kind === "line" ? 2 : 0} showTotal={stacked} orderedKeys={keys} colorResolver={color} />} />
            {visibleKeys.map((key, i) => kind === "line" ? (
              <Line key={key} dataKey={key} type="monotone" stroke={color(key)} strokeWidth={3} dot={{ r: 4, fill: "white", strokeWidth: 2 }} isAnimationActive={false}>
                {!compact && <LabelList dataKey={key} position="top" offset={12} formatter={value => Number(value).toFixed(2)} fill="#10284B" fontSize={12} />}
              </Line>
            ) : kind === "area" ? (
              <Area key={key} dataKey={key} stackId="sectors" type="monotone" fill={color(key)} fillOpacity={1} stroke={color(key)} isAnimationActive={false} />
            ) : (
              <Bar key={key} dataKey={key} stackId={stacked ? "sectors" : undefined} fill={color(key)} maxBarSize={90}
                radius={i === visibleKeys.length - 1 ? [5, 5, 0, 0] : 0} isAnimationActive={false}>
                {!stacked && <LabelList dataKey={key} position="top" formatter={value => Math.round(value).toLocaleString("en-IN")} fill="#10284B" fontSize={12} />}
              </Bar>
            ))}
          </Chart>
        </ResponsiveContainer>
      </div>
      <ChartLegend variant={kind === "line" ? "line" : "square"} items={keys.map(key => ({ key, name: key, color: color(key) }))}
        hiddenKeys={hidden} onToggle={key => setHidden(current => current.includes(key) ? current.filter(item => item !== key) : [...current, key])} />
    </div>
  );
}
