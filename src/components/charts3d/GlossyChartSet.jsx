import ChartCard from "./ChartCard";
import Custom3DBar from "./Custom3DBar";
import Custom3DStackedArea from "./Custom3DStackedArea";
import GradientLineChart from "./GradientLineChart";
import { DEMAND_SECTOR_ORDER, ELECTRICITY_SECTOR_ORDER } from "./chartTheme";
import { YEARS } from "../../data/baseData";
import "./glossyCharts.css";

const ChartIcon = ({ kind }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {kind === "bar" ? (
      <g fill="currentColor"><rect x="3" y="14" width="4" height="7" rx="1" /><rect x="10" y="8" width="4" height="13" rx="1" /><rect x="17" y="2" width="4" height="19" rx="1" /></g>
    ) : kind === "leaf" ? (
      <g stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M20 3C8 3 3 8 5 15c3 8 16 5 15-12Z" /><path d="M4 22 17 7" /></g>
    ) : <path fill="currentColor" d="m14 2-11 13h8l-1 7L22 9h-9z" />}
  </svg>
);

const cardProps = (kind = "bolt") => ({
  className: "glossy-chart",
  accentColor: kind === "bar" ? undefined : "#0891B2",
  icon: {
    bg: kind === "bar" ? "#E0F2FE" : "#16A34A",
    color: kind === "bar" ? "#078BE5" : "#FFFFFF",
    node: <ChartIcon kind={kind} />
  }
});

export default function GlossyChartSet({ result, electricityBySector }) {
  return (
    <>
      <ChartCard {...cardProps("bar")} className="glossy-chart col-span-12" title="Total Energy Demand" subtitle="Projected Energy Demand (Maharashtra)" unit="TWh / year">
        <p className="mb-1 px-2 text-xs text-slate-500">Click or tap a bar to view that year’s sector breakdown.</p>
        <Custom3DBar glossy series={result.demandTotal} years={YEARS} height={410} sectorSeries={result.demand} />
      </ChartCard>
      <ChartCard {...cardProps("leaf")} className="glossy-chart col-span-12" title="Per Capita Emissions" unit="tCO₂e / person">
        <GradientLineChart glossy series={result.emissionsPerPerson} years={YEARS} height={410} />
      </ChartCard>
      <ChartCard {...cardProps()} className="glossy-chart col-span-12 lg:col-span-6" title="Energy Demand by Sector" unit="TWh / year">
        <Custom3DStackedArea glossy series={result.demand} years={YEARS} sectorOrder={DEMAND_SECTOR_ORDER} height={410} />
      </ChartCard>
      <ChartCard className="glossy-chart col-span-12 lg:col-span-6" accentColor="#84CC36" title="Electricity Demand by Sector" unit="TWh / year">
        <Custom3DStackedArea glossy yAxisLabel="Electricity Demand (TWh)" series={electricityBySector} years={YEARS} sectorOrder={ELECTRICITY_SECTOR_ORDER} height={410} />
      </ChartCard>
    </>
  );
}
