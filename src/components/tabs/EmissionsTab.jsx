// import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import StatCard from "../common/StatCard";
import ChartCard from "../common/ChartCard";
import ChartTooltip from "../common/ChartTooltip";
import ChangeText from "../common/ChangeText";
// import DataTable from "../common/DataTable";
// import LeverEffects from "../sections/LeverEffects";
import { axisProps, chartMargin, gridProps, legendProps } from "../common/chartTheme";
import { BASE, YEARS } from "../../data/baseData";
// import { allLevers, levelsFor } from "../../data/levers";
import { colors } from "../../data/colors";
// import { integrate } from "../../data/model";
import { formatNumber } from "../../utils/format";
// const LAST = YEARS.length - 1;
const SimpleLines = ({ rows, lines, unit, digits = 1, dual }) => (
  <div className="chart_box">
    <ResponsiveContainer>
      <LineChart data={rows} margin={dual ? { ...chartMargin, right: 0 } : chartMargin}>
        <CartesianGrid {...gridProps} />
        <XAxis dataKey="year" {...axisProps} />
        <YAxis yAxisId="left" {...axisProps} domain={["auto", "auto"]} />
        {dual && <YAxis yAxisId="right" orientation="right" {...axisProps} domain={["auto", "auto"]} />}
        <Tooltip content={<ChartTooltip unit={unit} digits={digits} />} />
        <Legend {...legendProps} />
        {lines.map((line) => <Line key={line.key} yAxisId={line.axis || "left"} type="monotone" dataKey={line.key} name={line.name} stroke={line.color} strokeWidth={line.width || 2} strokeDasharray={line.dashed ? "5 4" : ""} dot={line.dashed || line.noDot ? false : { r: 3 }} />)}
      </LineChart>
    </ResponsiveContainer>
  </div>
);
const EmissionsTab = ({ result, bau, levels, gdpCase, scenarioKey }) => {
  const isBau = scenarioKey === "bau";
  // const label = scenarioKey ? SCENARIOS[scenarioKey].name : "Your pathway";
  // const lineColor = scenarioKey ? SCENARIOS[scenarioKey].color : colors.blue;
  // const cooking = cookingFor(levels);
  // const cookingBau = cookingFor(levelsFor("bau"));
  // const avoided = integrate(bau.emissions) - integrate(result.emissions);
  // const totalCumulative = integrate(result.emissions);
  // const totalBau = integrate(bau.emissions);
  const sum = (arr) => (arr || []).reduce((acc, val) => acc + (Number(val) || 0), 0);
  const totalEmissions = sum(result.emissions);
  const totalBauEmissions = sum(bau.emissions);
  const totalPerCapita = sum(result.emissionsPerPerson);
  const totalBauPerCapita = sum(bau.emissionsPerPerson);

  /*
  const effects = useMemo(() => {
    const base = levelsFor("bau");
    return allLevers
      .filter((lever) => levels[lever.id] !== lever.levels.bau)
      .map((lever) => ({ id: lever.id, name: lever.name, from: lever.levels.bau, to: levels[lever.id], delta: runModel({ ...base, [lever.id]: levels[lever.id] }, gdpCase).emissions[LAST] - bau.emissions[LAST] }))
      .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
  }, [levels, gdpCase, bau]);
  */

  const rows = YEARS.map((year, i) => ({
    year,
    bau: bau.emissions[i],
    current: result.emissions[i],
    // cookBau: cookingBau.energy[i],
    // cook: cooking.energy[i],
    gsdp: result.gdp[i] / 1000,
    population: BASE.pop[i],
    intensity: result.intensity[i],
    perPerson: result.energyPerPerson[i],
    emissionsPerPerson: result.emissionsPerPerson[i]
  }));

  /*
  const tableRows = YEARS.map((year, i) => ({ year, emissions: result.emissions[i], emissionsChange: result.emissions[i] - bau.emissions[i], cookEnergy: cooking.energy[i], cookEnergyChange: cooking.energy[i] - cookingBau.energy[i], cookEmissions: cooking.emissions[i], cookEmissionsChange: cooking.emissions[i] - cookingBau.emissions[i] }));
  const toneClass = (value) => (value < -0.005 ? "text_good" : value > 0.005 ? "text_bad" : "text_muted");
  const columns = [
    { key: "year", label: "Year" },
    { key: "emissions", label: "Emissions (MtCO₂e)", render: (row) => formatNumber(row.emissions, 1) },
    { key: "emissionsChange", label: "Change vs BAU", render: (row) => formatSigned(row.emissionsChange, 1), className: (row) => toneClass(row.emissionsChange) },
    { key: "cookEnergy", label: "Cooking energy (TWh)", render: (row) => formatNumber(row.cookEnergy, 1) },
    { key: "cookEnergyChange", label: "Change vs BAU", render: (row) => formatSigned(row.cookEnergyChange, 1), className: (row) => toneClass(row.cookEnergyChange) },
    { key: "cookEmissions", label: "Cooking emissions (MtCO₂e)", render: (row) => formatNumber(row.cookEmissions, 2) },
    { key: "cookEmissionsChange", label: "Change vs BAU", render: (row) => formatSigned(row.cookEmissionsChange, 2), className: (row) => toneClass(row.cookEmissionsChange) }
  ];
  */

  return (
    <>
      <div className="stat_grid">
        <StatCard
          label="Total Emissions 2021–2050"
          value={formatNumber(totalEmissions, 2)}
          unit="MtCO₂e"
          note={<ChangeText value={totalEmissions} base={totalBauEmissions} isSame={isBau} suffix="vs BAU" />}
          color={colors.red}
        />
        <StatCard
          label="Per Capita Emissions 2021–2050"
          value={formatNumber(totalPerCapita, 2)}
          unit="tCO₂e / person"
          note={<ChangeText value={totalPerCapita} base={totalBauPerCapita} isSame={isBau} suffix="vs BAU" />}
          color={colors.blue}
        />
        {/* <StatCard label="Cooking energy in 2050" value={formatNumber(cooking.energy[LAST], 1)} unit="TWh" note={<ChangeText value={cooking.energy[LAST]} base={cookingBau.energy[LAST]} isSame={isBau} />} color={colors.orange} /> */}
        {/* <StatCard label="Clean share of supply, 2050" value={formatNumber(result.cleanShare[LAST], 1)} unit="%" note={<ChangeText value={result.cleanShare[LAST]} base={bau.cleanShare[LAST]} lowerIsBetter={false} isSame={isBau} />} color={colors.blue} /> */}
      </div>

      <div className="content_grid">
        {/* Total Emissions 2021–2050 (bar chart) */}
        <ChartCard title="Total Emissions 2021–2050" subtitle="Greenhouse gas emissions trajectory" unit="MtCO₂e">
          <div className="chart_box">
            <ResponsiveContainer>
              <BarChart data={rows} margin={chartMargin}>
                <CartesianGrid {...gridProps} />
                <XAxis dataKey="year" {...axisProps} />
                <YAxis {...axisProps} />
                <Tooltip content={<ChartTooltip unit="MtCO₂e" digits={1} />} cursor={{ fill: "#F4F6F8" }} />
                <Bar dataKey="current" name="Total Emissions" fill={colors.red} radius={[5, 5, 0, 0]} maxBarSize={34} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* Per Capita Emissions 2021–2050 (line chart) */}
        <ChartCard title="Per Capita Emissions 2021–2050" subtitle="Emissions per person from 2021 to 2050" unit="tCO₂e / person">
          <SimpleLines rows={rows} unit="tCO₂e" digits={2} lines={[{ key: "emissionsPerPerson", name: "Per Capita Emissions", color: colors.blue, width: 2.5 }]} />
        </ChartCard>

        {/* Previous charts commented out:
        <ChartCard title="Greenhouse gas emissions" subtitle={isBau ? "BAU baseline trajectory" : `${label} against the BAU baseline`} unit="MtCO₂e / year">
          <SimpleLines rows={rows} unit="Mt" lines={[{ key: "bau", name: "BAU baseline", color: "#64748B", dashed: true }, { key: "current", name: label, color: lineColor, width: 2.5 }]} />
        </ChartCard>
        <ChartCard title="What your changes do" subtitle="Effect of each changed lever on 2050 emissions" unit="MtCO₂e">
          <LeverEffects effects={effects} />
        </ChartCard>
        <ChartCard title="All four scenarios" subtitle="Emissions trajectories side by side" unit="MtCO₂e / year">
          <SimpleLines rows={rows} unit="Mt" lines={[...Object.entries(SCENARIOS).map(([key, scenario]) => ({ key, name: scenario.name, color: scenario.color, dashed: key === "bau", width: 1.6, noDot: true })), { key: "current", name: "Your pathway", color: "#0F1B24", width: 3 }]} />
        </ChartCard>
        <ChartCard title="Cooking energy" subtitle="Household and commercial cooking, against BAU" unit="TWh / year">
          <SimpleLines rows={rows} unit="TWh" lines={[{ key: "cookBau", name: "BAU", color: "#64748B", dashed: true }, { key: "cook", name: label, color: lineColor, width: 2.5 }]} />
        </ChartCard>
        <ChartCard title="Year-by-year projection" subtitle={isBau ? "BAU baseline values" : `${label} against BAU`} unit="vs BAU" wide>
          <DataTable columns={columns} rows={tableRows} />
        </ChartCard>
        <ChartCard title="Economy and population" subtitle="GSDP in ₹ lakh crore (left), population in millions (right)" unit="2021–2050">
          <SimpleLines rows={rows} unit="" dual lines={[{ key: "gsdp", name: "GSDP (₹ lakh crore)", color: colors.green }, { key: "population", name: "Population (million)", color: colors.blue, axis: "right" }]} />
        </ChartCard>
        <ChartCard title="Energy needed per unit of GDP" subtitle="Falling intensity means growth is getting more efficient" unit="kWh per ₹1,000">
          <div className="chart_box">
            <ResponsiveContainer>
              <BarChart data={rows} margin={chartMargin}>
                <CartesianGrid {...gridProps} />
                <XAxis dataKey="year" {...axisProps} />
                <YAxis {...axisProps} />
                <Tooltip content={<ChartTooltip unit="kWh" />} cursor={{ fill: "#F4F6F8" }} />
                <Bar dataKey="intensity" name="Intensity" fill={colors.orange} radius={[5, 5, 0, 0]} maxBarSize={34} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
        <ChartCard title="Energy use per person" subtitle="Final energy demand divided by population" unit="kWh / person">
          <SimpleLines rows={rows} unit="kWh" digits={0} lines={[{ key: "perPerson", name: "Per person", color: colors.violet, width: 2.5 }]} />
        </ChartCard>
        <ChartCard title="Emissions per person" subtitle={`${label} pathway`} unit="tCO₂e / person">
          <SimpleLines rows={rows} unit="t" digits={2} lines={[{ key: "emissionsPerPerson", name: "Per person", color: colors.red, width: 2.5 }]} />
        </ChartCard>
        */}
      </div>
    </>
  );
};
export default EmissionsTab;
