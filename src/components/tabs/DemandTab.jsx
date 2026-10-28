import StatCard from "../common/StatCard";
import ChartCard from "../common/ChartCard";
// import DataTable from "../common/DataTable";
import StackedAreaChart from "../common/StackedAreaChart";
import StackedBarChart from "../common/StackedBarChart";
// import SectorDetails from "../sections/SectorDetails";
// import { BASE } from "../../data/baseData";
import { colors, demandColors, electricityColors } from "../../data/colors";
import { formatNumber, timesText } from "../../utils/format";
const DemandTab = ({ result, levels }) => {
  const { demand, demandTotal, electricity, electricityTotal } = result;
  const last = demandTotal.length - 1;
  // const industryShare = (demand.Industry[last] / demandTotal[last]) * 100;
  // const industryStart = (BASE.demand.Industry[0] / demandTotal[0]) * 100;
  // const perPersonStart = (electricityTotal[0] * 1000) / BASE.pop[0];
  // const perPersonEnd = (electricityTotal[last] * 1000) / BASE.pop[last];
  // const growth = (series) => (Math.pow(series[last] / series[0], 1 / 29) - 1) * 100;
  /*
  const rows = Object.keys(demand).map((sector) => ({ sector, series: demand[sector] }));
  const columns = [
    { key: "sector", label: "Sector" },
    { key: "start", label: "2021", render: (row) => formatNumber(row.series[0], 1) },
    { key: "mid", label: "2035", render: (row) => formatNumber(row.series[3], 1) },
    { key: "end", label: "2050", render: (row) => formatNumber(row.series[last], 1) },
    { key: "growth", label: "Growth per year", render: (row) => `${growth(row.series) > 0 ? "+" : "−"}${formatNumber(Math.abs(growth(row.series)), 1)}%`, className: (row) => (growth(row.series) < 0 ? "text_good" : "") },
    { key: "share", label: "Share in 2050", render: (row) => `${formatNumber((row.series[last] / demandTotal[last]) * 100)}%` }
  ];
  const footer = { sector: "Total", start: formatNumber(demandTotal[0], 1), mid: formatNumber(demandTotal[3], 1), end: formatNumber(demandTotal[last], 1), growth: `+${formatNumber(growth(demandTotal), 1)}%`, share: "100%" };
  */
  return (
    <>
      <div className="stat_grid">
        <StatCard label="Energy demand in 2050" value={formatNumber(demandTotal[last])} unit="TWh" note={timesText(demandTotal)} color={colors.green} />
        <StatCard label="Electricity demand in 2050" value={formatNumber(electricityTotal[last])} unit="TWh" note={timesText(electricityTotal)} color={colors.blue} />
        {/* <StatCard label="Industry share of demand" value={formatNumber(industryShare)} unit="%" note={fromText(industryStart, industryShare, "%")} color={colors.orange} />
        <StatCard label="Electricity per person" value={formatNumber(perPersonEnd)} unit="kWh" note={fromText(perPersonStart, perPersonEnd, " kWh")} color={colors.violet} /> */}
      </div>
      <div className="content_grid">
        <ChartCard title="Energy demand by sector" subtitle="Final energy use" unit="TWh / year">
          <StackedAreaChart series={demand} colorMap={demandColors} unit="TWh" />
        </ChartCard>
        <ChartCard title="Electricity demand" subtitle="By consumer category" unit="TWh / year">
          <StackedBarChart series={electricity} colorMap={electricityColors} unit="TWh" />
        </ChartCard>
        {/* Passenger km per person */}
        {/* <SectorDetails levels={levels} /> */}

        {/* Sector growth, 2021 to 2050 */}
        {/* <ChartCard title="Sector growth, 2021 to 2050" subtitle="Energy demand on the current pathway" unit="TWh" wide>
          <DataTable columns={columns} rows={rows} footer={footer} />
        </ChartCard> */}
      </div>
    </>
  );
};
export default DemandTab;
