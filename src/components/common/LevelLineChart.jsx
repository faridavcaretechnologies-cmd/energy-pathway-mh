import { useState } from "react";
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import ChartTooltip from "./ChartTooltip";
import { InteractiveLegend } from "./ChartLegend";
import { axisProps, chartMargin, gridProps } from "./chartTheme";
import { levelColors } from "../../data/colors";
import { YEARS } from "../../data/baseData";

const LevelLineChart = ({ data, selected, height = "chart_box" }) => {
  const [hiddenKeys, setHiddenKeys] = useState([]);
  const active = selected || 2;
  const names = data.L.map((_, j) => `Level ${j + 1}${selected === j + 1 ? " (your setting)" : ""}`);
  const rows = YEARS.map((year, i) => ({ year, ...Object.fromEntries(data.L.map((series, j) => [`level${j + 1}`, series[i]])) }));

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
    <div className={height}>
      <ResponsiveContainer>
        <LineChart data={rows} margin={chartMargin}>
          <CartesianGrid {...gridProps} />
          <XAxis dataKey="year" {...axisProps} />
          <YAxis {...axisProps} />
          <Tooltip content={<ChartTooltip unit={data.unit} digits={data.dec} />} />
          <Legend content={<InteractiveLegend hiddenKeys={hiddenKeys} onToggle={toggleKey} />} />
          {data.L.map((_, j) => {
            const dataKey = `level${j + 1}`;
            const name = names[j];
            return (
              <Line
                key={j}
                type="monotone"
                dataKey={dataKey}
                name={name}
                stroke={levelColors[j]}
                strokeWidth={active === j + 1 ? 3 : 1.6}
                strokeDasharray={active === j + 1 ? "" : "5 4"}
                dot={active === j + 1 ? { r: 3 } : false}
                hide={hiddenKeys.includes(dataKey) || (name && hiddenKeys.includes(name))}
              />
            );
          })}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default LevelLineChart;
