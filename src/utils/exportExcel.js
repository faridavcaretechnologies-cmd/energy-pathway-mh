import * as XLSX from "xlsx";
import { YEARS } from "../data/baseData";

export const exportToExcel = (result) => {
  if (!result) return;

  const {
    demand = {},
    demandTotal = [],
    electricity = {},
    electricityTotal = [],
    supply = {},
    supplyTotal = [],
    cleanSources = {},
    emissions = [],
    emissionsPerPerson = []
  } = result;

  const yearsHeader = ["Category / Sector", ...YEARS];

  // 1. Energy Demand by Sector
  const energyDemandRows = [
    ["Energy demand by sector (TWh / year)"],
    yearsHeader,
    ["Industry", ...(demand.Industry || []).map((v) => Math.round(Number(v) || 0))],
    ["Transport", ...(demand.Transport || []).map((v) => Math.round(Number(v) || 0))],
    ["Buildings", ...(demand.Buildings || []).map((v) => Math.round(Number(v) || 0))],
    ["Agriculture", ...(demand.Agriculture || []).map((v) => Math.round(Number(v) || 0))],
    ["Cooking", ...(demand.Cooking || []).map((v) => Math.round(Number(v) || 0))],
    ...(demand["Miscellaneous Electricity"]?.some((v) => Number(v) > 0)
      ? [["Miscellaneous Electricity", ...demand["Miscellaneous Electricity"].map((v) => Math.round(Number(v) || 0))]]
      : []),
    ["Total", ...demandTotal.map((v) => Math.round(Number(v) || 0))]
  ];

  // 2. Electricity Demand by Sector
  const electricityRows = [
    ["Electricity demand by sector (TWh / year)"],
    yearsHeader,
    ["Industry", ...(electricity.Industry || []).map((v) => Math.round(Number(v) || 0))],
    ["Transport", ...(electricity.Others || []).map((v) => Math.round(Number(v) || 0))],
    [
      "Buildings",
      ...YEARS.map((_, i) =>
        Math.round((Number(electricity.Residential?.[i]) || 0) + (Number(electricity.Commercial?.[i]) || 0))
      )
    ],
    ["Agriculture", ...(electricity.Agriculture || []).map((v) => Math.round(Number(v) || 0))],
    ["Total", ...electricityTotal.map((v) => Math.round(Number(v) || 0))]
  ];

  // 3. Primary Energy Supply
  const primarySupplyRows = [
    ["Primary energy supply (TWh / year)"],
    yearsHeader,
    ["Renewable & clean energy", ...(supply.clean || []).map((v) => Math.round(Number(v) || 0))],
    ["Agriculture/waste", ...(supply.bio || []).map((v) => Math.round(Number(v) || 0))],
    ["Coal", ...(supply.coal || []).map((v) => Math.round(Number(v) || 0))],
    ["Oil & petroleum products", ...(supply.oil || []).map((v) => Math.round(Number(v) || 0))],
    ["Natural gas", ...(supply.gas || []).map((v) => Math.round(Number(v) || 0))],
    ...(supply.electricityImports?.some((v) => Math.abs(Number(v)) > 0.01)
      ? [["Electricity imports", ...supply.electricityImports.map((v) => Math.round(Number(v) || 0))]]
      : []),
    ["Total", ...supplyTotal.map((v) => Math.round(Number(v) || 0))]
  ];

  // 4. Renewable & Clean Energy Supply
  const cleanTotal = YEARS.map((_, i) =>
    Math.round(
      (Number(cleanSources.Solar?.[i]) || 0) +
      (Number(cleanSources.Nuclear?.[i]) || 0) +
      (Number(cleanSources.Hydro?.[i]) || 0) +
      (Number(cleanSources.Wind?.[i]) || 0)
    )
  );

  const cleanSupplyRows = [
    ["Renewable & clean energy supply (TWh / year)"],
    yearsHeader,
    ["Solar", ...(cleanSources.Solar || []).map((v) => Math.round(Number(v) || 0))],
    ["Nuclear", ...(cleanSources.Nuclear || []).map((v) => Math.round(Number(v) || 0))],
    ["Hydro", ...(cleanSources.Hydro || []).map((v) => Math.round(Number(v) || 0))],
    ["Wind", ...(cleanSources.Wind || []).map((v) => Math.round(Number(v) || 0))],
    ["Total", ...cleanTotal]
  ];

  // 5. Total Emissions 2021–2050
  const totalEmissionsRows = [
    ["Total Emissions 2021–2050 (MtCO₂e)"],
    yearsHeader,
    ["Total Emissions", ...emissions.map((v) => Number((Number(v) || 0).toFixed(2)))]
  ];

  // 6. Per Capita Emissions 2021–2050
  const perCapitaEmissionsRows = [
    ["Per Capita Emissions 2021–2050 (tCO₂e / person)"],
    yearsHeader,
    ["Per Capita Emissions", ...emissionsPerPerson.map((v) => Number((Number(v) || 0).toFixed(2)))]
  ];

  // Combined Summary Sheet Data
  const summaryData = [
    ["Madhya Pradesh State Energy Calculator - Full Data Export"],
    [],
    ...energyDemandRows,
    [],
    ...electricityRows,
    [],
    ...primarySupplyRows,
    [],
    ...cleanSupplyRows,
    [],
    ...totalEmissionsRows,
    [],
    ...perCapitaEmissionsRows
  ];

  const wb = XLSX.utils.book_new();

  const colWidths = [{ wch: 30 }, ...YEARS.map(() => ({ wch: 12 }))];

  // Helper to add sheet with column widths
  const addSheet = (data, sheetName) => {
    const ws = XLSX.utils.aoa_to_sheet(data);
    ws["!cols"] = colWidths;
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
  };

  addSheet(summaryData, "Summary");
  addSheet(energyDemandRows, "Energy Demand");
  addSheet(electricityRows, "Electricity Demand");
  addSheet(primarySupplyRows, "Primary Supply");
  addSheet(cleanSupplyRows, "Clean Energy Supply");
  addSheet(totalEmissionsRows, "Total Emissions");
  addSheet(perCapitaEmissionsRows, "Per Capita Emissions");

  XLSX.writeFile(wb, "Madhya_Pradesh_State_Energy_Pathways_Data.xlsx");
};

