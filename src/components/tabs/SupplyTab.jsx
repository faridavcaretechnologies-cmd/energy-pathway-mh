import { useState } from "react";
// import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import StatCard from "../common/StatCard";
import ChartCard from "../common/ChartCard";
// import ChartTooltip from "../common/ChartTooltip";
import StackedAreaChart from "../common/StackedAreaChart";
import StackedBarChart from "../common/StackedBarChart";
import LevelLineChart from "../common/LevelLineChart";
import StaticLineChart from "../common/StaticLineChart";
import TotalBarChart from "../common/TotalBarChart";
// import { axisProps } from "../common/chartTheme";
// import { BASE, YEARS } from "../../data/baseData";
import { LEVEL_DATA } from "../../data/levelData";
// import { supplyViews } from "../../data/sectorViews";
import { cleanColors, colors, supplyColors } from "../../data/colors";

const SupplyTab = ({ result, levels }) => {
  const [view] = useState("supply");
  const { supply, supplyTotal, cleanSources } = result;
  const cleanTotal =
    supply?.clean && supply.clean.some((v) => Number(v) > 0)
      ? supply.clean
      : (cleanSources?.Solar || []).map((_, i) =>
          Object.values(cleanSources).reduce((sum, s) => sum + (Number(s?.[i]) || 0), 0)
        );
  const supplySeries = {
    "Renewable & clean energy": supply.clean,
    "Agriculture/waste": supply.bio,
    "Coal": supply.coal,
    "Oil & petroleum products": supply.oil,
    "Natural gas": supply.gas,
    ...(supply.electricityImports?.some((v) => Math.abs(Number(v)) > 0.01)
      ? { "Electricity imports": supply.electricityImports }
      : {})
  };
  const levelData = view === "supply" ? null : LEVEL_DATA[view];
  const selected = levelData && levelData.lever != null ? levels[levelData.lever] : null;
  let title = "Primary energy supply";
  let subtitle = "";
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
        <StatCard label="Primary supply" series={supplyTotal} unit="TWh" color={colors.green} />
        <StatCard label="Renewable & clean energy" series={cleanTotal} unit="TWh" color={colors.blue} />
      </div>
      <div className="content_grid">
        <ChartCard title="Total primary energy supply" unit="TWh / year" wide>
          <TotalBarChart totalSeries={supplyTotal} name="Total primary energy supply" color={colors.green} unit="TWh" />
        </ChartCard>
        <ChartCard title={title} subtitle={subtitle} unit={unit} source={levelData ? levelData.src : null}>
          {!levelData && <StackedAreaChart series={supplySeries} colorMap={supplyColors} unit="TWh" />}
          {levelData && levelData.static && <StaticLineChart data={levelData} />}
          {levelData && !levelData.static && <LevelLineChart data={levelData} selected={selected} />}
        </ChartCard>
        <ChartCard title="Renewable & clean energy supply" unit="TWh / year">
          <StackedBarChart series={cleanSources} colorMap={cleanColors} unit="TWh" />
        </ChartCard>
      </div>
    </>
  );
};
export default SupplyTab;
