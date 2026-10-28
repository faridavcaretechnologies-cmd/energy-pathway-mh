import { useState } from "react";
// import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import StatCard from "../common/StatCard";
import ChartCard from "../common/ChartCard";
// import ChartTooltip from "../common/ChartTooltip";
import StackedAreaChart from "../common/StackedAreaChart";
import StackedBarChart from "../common/StackedBarChart";
import LevelLineChart from "../common/LevelLineChart";
import StaticLineChart from "../common/StaticLineChart";
// import { axisProps } from "../common/chartTheme";
// import { BASE, YEARS } from "../../data/baseData";
import { LEVEL_DATA } from "../../data/levelData";
// import { supplyViews } from "../../data/sectorViews";
import { cleanColors, colors, supplyColors } from "../../data/colors";
import { formatNumber, timesText } from "../../utils/format";
const SupplyTab = ({ result, levels }) => {
  const [view] = useState("supply");
  const { supply, supplyTotal, cleanSources } = result;
  const last = supplyTotal.length - 1;
  const supplySeries = {
    "Renewable & clean energy": supply.clean,
    "Agriculture/waste": supply.bio,
    "Coal": supply.coal,
    "Oil & petroleum products": supply.oil,
    "Natural gas": supply.gas
  };
  const levelData = view === "supply" ? null : LEVEL_DATA[view];
  const selected = levelData && levelData.lever != null ? levels[levelData.lever] : null;
  let title = "Primary energy supply";
  let subtitle = "Where the state's energy comes from";
  let unit = "TWh / year";
  if (levelData) {
    title = levelData.title;
    unit = levelData.unit;
    subtitle = levelData.static ? "Excel saved setting. Does not change with the levers" : selected ? `By ambition level. Solid line = Level ${selected}, your current lever setting` : "By ambition level. Not linked to a lever; Level 2 shown solid";
  }
  // const totalCapacity = capacity ? capacity.reduce((total, item) => total + item.value, 0) : 0;
  /*
  const picker = (
    <div className="view_picker">
      <label htmlFor="supplyView" className="text-[12px] font-medium text-[#5F6F7A] lg:text-[13px]">View</label>
      <select id="supplyView" className="select_input" value={view} onChange={(event) => setView(event.target.value)}>
        {supplyViews.map((section) => section.group ? (
          <optgroup key={section.group} label={section.group}>
            {section.items.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
          </optgroup>
        ) : section.items.map((item) => <option key={item.id} value={item.id}>{item.label}</option>))}
      </select>
    </div>
  );
  */
  return (
    <>
      <div className="stat_grid">
        <StatCard label="Primary supply in 2050" value={formatNumber(supplyTotal[last])} unit="TWh" note={timesText(supplyTotal)} color={colors.green} />
        {/* <StatCard label="Coal share of supply" value={formatNumber(result.coalShare[last])} unit="%" note={`Was ${formatNumber((BASE.supply.coal[0] / supplyTotal[0]) * 100)}% in 2021`} color={colors.red} />
        <StatCard label="Clean share of supply" value={formatNumber(result.cleanShare[last])} unit="%" note={`Was ${formatNumber((BASE.supply.clean[0] / supplyTotal[0]) * 100)}% in 2021`} color={colors.blue} />
        <StatCard label="Renewables in electricity" value={formatNumber(renewableShare[last], 1)} unit="%" note={`Was ${formatNumber(renewableShare[0], 1)}% in 2021`} color={colors.orange} /> */}
      </div>
      <div className="content_grid">
        <ChartCard title={title} subtitle={subtitle} unit={unit} source={levelData ? levelData.src : null}>
          {!levelData && <StackedAreaChart series={supplySeries} colorMap={supplyColors} unit="TWh" />}
          {levelData && levelData.static && <StaticLineChart data={levelData} />}
          {levelData && !levelData.static && <LevelLineChart data={levelData} selected={selected} />}
        </ChartCard>
        {/* Power capacity in 2050 */}
        {/* <ChartCard title="Power capacity in 2050" subtitle={`Installed capacity, ${formatNumber(totalCapacity)} GW in total`} unit="GW">
          <div className="chart_box lg:h-[356px]">
            <ResponsiveContainer>
              <BarChart data={capacity} layout="vertical" margin={{ top: 4, right: 16, left: 20, bottom: 0 }}>
                <CartesianGrid stroke="#EEF2F4" horizontal={false} />
                <XAxis type="number" {...axisProps} />
                <YAxis type="category" dataKey="name" width={96} {...axisProps} axisLine={false} interval={0} />
                <Tooltip content={<ChartTooltip unit="GW" />} cursor={{ fill: "#F4F6F8" }} />
                <Bar dataKey="value" name="Capacity" radius={[0, 4, 4, 0]} maxBarSize={20}>
                  {capacity.map((item) => <Cell key={item.name} fill={item.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard> */}
        {/* Renewable share of electricity */}
        {/* <ChartCard title="Renewable share of electricity" subtitle="As reported by the model" unit="%">
          <div className="chart_box">
            <ResponsiveContainer>
              <LineChart data={YEARS.map((year, i) => ({ year, share: renewableShare[i] }))} margin={chartMargin}>
                <CartesianGrid {...gridProps} />
                <XAxis dataKey="year" {...axisProps} />
                <YAxis {...axisProps} />
                <Tooltip content={<ChartTooltip unit="%" />} />
                <Line type="monotone" dataKey="share" name="Renewable share" stroke={colors.green} strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard> */}
        <ChartCard title="Clean sources in primary supply" subtitle="Solar, wind, hydro and nuclear" unit="TWh / year">
          <StackedBarChart series={cleanSources} colorMap={cleanColors} unit="TWh" />
        </ChartCard>
      </div>
    </>
  );
};
export default SupplyTab;
