import { useState } from "react";
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import ChartTooltip from "./ChartTooltip";
import { InteractiveLegend } from "./ChartLegend";
import { axisProps, chartMargin, gridProps } from "./chartTheme";
import { YEARS } from "../../data/baseData";

const StaticLineChart = ({ data }) => {
  const [hiddenKeys, setHiddenKeys] = useState([]);
  const keys = Object.keys(data.S);
  const rows = YEARS.map((year, i) => ({ year, ...Object.fromEntries(keys.map((key) => [key, data.S[key][i]])) }));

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
        <LineChart data={rows} margin={chartMargin}>
          <CartesianGrid {...gridProps} />
          <XAxis dataKey="year" {...axisProps} />
          <YAxis {...axisProps} />
          <Tooltip content={<ChartTooltip unit={data.unit} digits={data.dec} />} />
          <Legend content={<InteractiveLegend hiddenKeys={hiddenKeys} onToggle={toggleKey} />} />
          {keys.map((key, j) => (
            <Line
              key={key}
              type="monotone"
              dataKey={key}
              name={key}
              stroke={data.colors[j]}
              strokeWidth={2}
              dot={{ r: 3 }}
              hide={hiddenKeys.includes(key)}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default StaticLineChart;
