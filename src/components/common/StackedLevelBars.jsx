import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import ChartTooltip from "./ChartTooltip";
import { InteractiveLegend } from "./ChartLegend";
import { axisProps, chartMargin, gridProps } from "./chartTheme";

const StackedLevelBars = ({ view, selected }) => {
  const [hiddenKeys, setHiddenKeys] = useState([]);
  const keys = Object.keys(view.series);
  const count = view.levelCount || 4;
  const labels = [...(view.noBaseYear ? [] : ["2021"]), ...Array.from({ length: count }, (_, j) => `Level ${j + 1}${selected === j + 1 ? " ✓" : ""}`)];
  const rows = labels.map((label, i) => ({ label, ...Object.fromEntries(keys.map((key) => [key, view.series[key][i]])) }));
  const stacked = view.stacked !== false;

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
        <BarChart data={rows} margin={chartMargin}>
          <CartesianGrid {...gridProps} />
          <XAxis dataKey="label" {...axisProps} />
          <YAxis {...axisProps} domain={stacked ? [0, 100] : [0, "auto"]} />
          <Tooltip content={<ChartTooltip unit="%" />} cursor={{ fill: "#F4F6F8" }} />
          <Legend content={<InteractiveLegend hiddenKeys={hiddenKeys} onToggle={toggleKey} />} />
          {keys.map((key, j) => (
            <Bar
              key={key}
              dataKey={key}
              name={key}
              stackId={stacked ? "stack" : undefined}
              fill={view.colors[j]}
              maxBarSize={stacked ? 44 : 28}
              radius={stacked ? 0 : [3, 3, 0, 0]}
              hide={hiddenKeys.includes(key)}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default StackedLevelBars;
