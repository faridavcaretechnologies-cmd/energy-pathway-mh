import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import StatCard from "../common/StatCard";
import ChartCard from "../common/ChartCard";
import ChartTooltip from "./../common/ChartTooltip";
import { InteractiveLegend } from "../common/ChartLegend";
import { axisProps, chartMargin, gridProps } from "../common/chartTheme";
import { YEARS } from "../../data/baseData";
import { colors } from "../../data/colors";

const SimpleLines = ({ rows, lines, unit, digits = 1, dual }) => {
  const [hiddenKeys, setHiddenKeys] = useState([]);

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
        <LineChart data={rows} margin={dual ? { ...chartMargin, right: 0 } : chartMargin}>
          <CartesianGrid {...gridProps} />
          <XAxis dataKey="year" {...axisProps} />
          <YAxis yAxisId="left" {...axisProps} domain={["auto", "auto"]} />
          {dual && <YAxis yAxisId="right" orientation="right" {...axisProps} domain={["auto", "auto"]} />}
          <Tooltip content={<ChartTooltip unit={unit} digits={digits} />} />
          <Legend content={<InteractiveLegend hiddenKeys={hiddenKeys} onToggle={toggleKey} />} />
          {lines.map((line) => (
            <Line
              key={line.key}
              yAxisId={line.axis || "left"}
              type="monotone"
              dataKey={line.key}
              name={line.name}
              stroke={line.color}
              strokeWidth={line.width || 2}
              strokeDasharray={line.dashed ? "5 4" : ""}
              dot={line.dashed || line.noDot ? false : { r: 3 }}
              hide={hiddenKeys.includes(line.key) || (line.name && hiddenKeys.includes(line.name))}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
const EmissionsTab = ({ result, bau, levels, gdpCase, scenarioKey }) => {
  const [hiddenEmissions, setHiddenEmissions] = useState([]);

  const toggleEmissions = (key, name) => {
    setHiddenEmissions((prev) => {
      const match = prev.includes(key) ? key : (name && prev.includes(name) ? name : null);
      if (match) {
        return prev.filter((k) => k !== key && k !== name);
      }
      return [...prev, key];
    });
  };
// const isBau = scenarioKey === "bau";
  // const label = scenarioKey ? SCENARIOS[scenarioKey].name : "Your pathway";
  // const lineColor = scenarioKey ? SCENARIOS[scenarioKey].color : colors.blue;
  // const cooking = cookingFor(levels);
  // const cookingBau = cookingFor(levelsFor("bau"));
  // const avoided = integrate(bau.emissions) - integrate(result.emissions);
  // const totalCumulative = integrate(result.emissions);
  // const totalBau = integrate(bau.emissions);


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
    bau: bau?.emissions?.[i] ?? 0,
    current: result?.emissions?.[i] ?? 0,
    emissionsPerPerson: result?.emissionsPerPerson?.[i] ?? 0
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
          label="Total Emissions"
          series={result.emissions}
          unit="MtCO₂e"
          digits={2}
          color={colors.red}
        />
        <StatCard
          label="Per Capita Emissions"
          series={result.emissionsPerPerson}
          unit="tCO₂e / person"
          digits={2}
          color={colors.blue}
        />
      </div>

      <div className="content_grid">
        {/* Total Emissions 2021–2050 (bar chart) */}
        <ChartCard title="Total Emissions" unit="MtCO₂e">
          <div className="chart_box">
            <ResponsiveContainer>
              <BarChart data={rows} margin={chartMargin}>
                <CartesianGrid {...gridProps} />
                <XAxis dataKey="year" {...axisProps} />
                <YAxis {...axisProps} />
                <Tooltip content={<ChartTooltip unit="MtCO₂e" digits={1} />} cursor={{ fill: "#F4F6F8" }} />
                <Legend content={<InteractiveLegend hiddenKeys={hiddenEmissions} onToggle={toggleEmissions} />} />
                <Bar
                  dataKey="current"
                  name="Total Emissions"
                  fill={colors.red}
                  stroke="#B91C1C"
                  strokeWidth={1.8}
                  radius={[5, 5, 0, 0]}
                  maxBarSize={34}
                  hide={hiddenEmissions.includes("current") || hiddenEmissions.includes("Total Emissions")}
                >
                  {rows.map((entry, index) => {
                    const minOpacity = 0.20;
                    const maxOpacity = 1.00;
                    const opacity = minOpacity + (index / Math.max(1, rows.length - 1)) * (maxOpacity - minOpacity);
                    return (
                      <Cell
                        key={`cell-emissions-${index}`}
                        fill={colors.red}
                        fillOpacity={opacity}
                        stroke="#B91C1C"
                        strokeWidth={1.8}
                      />
                    );
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* Per Capita Emissions 2021–2050 (line chart) */}
        <ChartCard title="Per Capita Emissions" unit="tCO₂e / person">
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
