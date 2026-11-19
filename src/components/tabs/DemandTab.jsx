import StatCard from "../common/StatCard";
import ChartCard from "../common/ChartCard";
import StackedAreaChart from "../common/StackedAreaChart";
import StackedBarChart from "../common/StackedBarChart";
import TotalBarChart from "../common/TotalBarChart";
import { colors, demandColors } from "../../data/colors";

const DemandTab = ({ result, levels }) => {
  const { demand, demandTotal, electricity, electricityTotal } = result;

  const electricityBySector = {
    Industry: electricity.Industry || [],
    Transport: electricity.Others || [],
    Buildings: (electricity.Residential || []).map(
      (v, i) => (Number(v) || 0) + (Number(electricity.Commercial?.[i]) || 0)
    ),
    Agriculture: electricity.Agriculture || []
  };

  return (
    <>
      <div className="stat_grid">
        <StatCard label="Energy demand" series={demandTotal} unit="TWh" color={colors.green} />
        <StatCard label="Electricity demand" series={electricityTotal} unit="TWh" color={colors.blue} />
      </div>
      <div className="content_grid">
        <ChartCard title="Total energy demand" unit="TWh / year" wide>
          <TotalBarChart totalSeries={demandTotal} name="Total energy demand" color={colors.green} unit="TWh" />
        </ChartCard>
        <ChartCard title="Energy demand by sector" unit="TWh / year">
          <StackedAreaChart series={demand} colorMap={demandColors} unit="TWh" />
        </ChartCard>
        <ChartCard title="Electricity demand by sector" unit="TWh / year">
          <StackedBarChart series={electricityBySector} colorMap={demandColors} unit="TWh" />
        </ChartCard>
      </div>
    </>
  );
};
export default DemandTab;
