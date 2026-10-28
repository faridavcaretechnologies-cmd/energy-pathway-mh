import { colors } from "./colors";
import { TRANSPORT } from "./levelData";
export const sectorGroups = [
  {
    name: "Transport",
    icon: "bus",
    items: [
      // { id: "pkm", label: "Km per person", type: "level" },
      { id: "ptot", label: "Passenger demand", type: "level" },
      { id: "modal", label: "Passenger mode share", type: "stack", lever: 35, title: "Modal share of passenger transport", subtitle: "2021 and 2050 by ambition level. ✓ = your lever setting", unit: "% of passenger-km", src: "XII.a-ND,KS §2.3", series: { Road: [87.2, 89, 86.5, 83, 80], Rail: [11.3, 10, 12, 13, 15], Air: [1.5, 1, 1.5, 4, 5] }, colors: [colors.slate, colors.blue, colors.violet] },
      { id: "pp", label: "Public vs private", type: "stack", lever: 36, title: "Public vs private road transport", subtitle: "Share of road distance: 2021 and 2050 by ambition level. ✓ = your lever setting", unit: "% of road distance", src: "XII.a-ND,KS §2.4", series: { "Public (bus)": [60, ...TRANSPORT.pp.public.map((v) => v * 100)], "Private (car, 2W, 3W, taxi)": [40, ...TRANSPORT.pp.private.map((v) => v * 100)] }, colors: [colors.green, colors.slate] },
      { id: "freight", label: "Freight demand", type: "level" },
      { id: "fmodal", label: "Freight mode share", type: "stack", lever: 40, title: "Modal share of freight transport", subtitle: "2021 and 2050 by ambition level. ✓ = your lever setting", unit: "% of tonne-km", src: "XII.b-ND §2.2", series: { Road: [74, 78.9, 62.8, 56.2, 49.6], Rail: [25.5, 20, 35, 40, 45], Water: [0.1, 0.1, 0.2, 0.3, 0.4], Air: [0.4, 1, 2, 3.5, 5] }, colors: [colors.slate, colors.blue, colors.green, colors.violet] }
    ]
  },
  {
    name: "Industry",
    icon: "factory",
    items: [
      { id: "cement", label: "Cement", type: "level" },
      { id: "fert", label: "Fertiliser", type: "level" },
      { id: "refin", label: "Refinery", type: "level" }
    ]
  },
  {
    name: "Agriculture",
    icon: "sprout",
    items: [
      { id: "tractors", label: "Number of tractors", type: "level" },
      { id: "tdiesel", label: "Tractor diesel demand", type: "level" },
      { id: "pumps", label: "Irrigation pump fuel mix", type: "stack", lever: 52, title: "Fuel used by irrigation pumps", subtitle: "2021 and 2050 by ambition level (sheet levels A to D). ✓ = your lever setting", unit: "% of pumping demand", src: "XIV-Evelin, choice of fuel for agriculture pumpsets in 2050", series: { Diesel: [40, 40, 25, 10, 0], "Grid electricity": [50, 50, 50, 40, 20], Solar: [10, 10, 25, 50, 80] }, colors: [colors.oil, colors.blue, colors.amber] }
    ]
  },
  {
    name: "Buildings",
    icon: "home",
    items: [
      { id: "bstruct", label: "Floor space by building type", type: "stack", lever: 41, levelCount: 3, title: "Urban residential floor space by building type", subtitle: "2021 and 2050 by ambition level (levels 1 to 3 only). ✓ = your lever setting", unit: "% of floor space", src: "X.a-RM, structure of cities", series: { "High rise": [34, 20, 45, 60], "Horizontal development": [65, 66, 41, 26], "Affordable housing": [1, 14, 14, 14] }, colors: [colors.blue, colors.amber, colors.green] },
      { id: "bsmart", label: "Smart building measures", type: "stack", lever: 44, noBaseYear: true, stacked: false, title: "Smart building measures in new urban homes", subtitle: "Penetration in 2050 by ambition level. ✓ = your lever setting", unit: "% of new stock", src: "X.a-RM, penetration of smart building interventions", series: { "High rise": [11, 54, 81, 98], "Horizontal development": [5, 43, 60, 87], "Affordable housing": [0, 0, 5, 10] }, colors: [colors.blue, colors.amber, colors.green] }
    ]
  }
];
export const supplyViews = [
  { group: null, items: [{ id: "supply", label: "Primary energy supply" }] },
  { group: "Power capacity", items: [{ id: "solar", label: "Utility solar PV" }, { id: "rooftop", label: "Distributed (rooftop) solar PV" }, { id: "onwind", label: "Onshore wind" }, { id: "nuclear", label: "Nuclear" }, { id: "lhydro", label: "Large hydro" }, { id: "shydro", label: "Small hydro" }, { id: "gas", label: "Gas power stations" }, { id: "ccs", label: "Coal with carbon capture (CCS)" }, { id: "wte", label: "Waste to electricity" }] },
  { group: "Grid and trade", items: [{ id: "storage", label: "Energy storage" }, { id: "tdloss", label: "Transmission and distribution losses" }, { id: "peak", label: "Peak electricity demand" }, { id: "trade", label: "Electricity imports and exports" }, { id: "fossil", label: "Fossil fuel imports" }] },
  { group: "Bioenergy and heat", items: [{ id: "swh", label: "Solar water heaters" }, { id: "sugar", label: "Land under sugarcane for biofuels" }, { id: "residue", label: "Agricultural residue available" }, { id: "biogas", label: "Biogas production" }] }
];
