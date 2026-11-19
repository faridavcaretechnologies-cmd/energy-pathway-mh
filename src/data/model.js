import { allLevers, levelsFor } from "./levers";
import { BASE, EFFECT, GDP_ELASTICITY, GDP_GROWTH, GDP_STEPS, RENEWABLE_SHARE_BASE, SCENARIOS, YEARS } from "./baseData";
const SECTORS = ["Industry", "Transport", "Buildings", "Agriculture", "Cooking"];
const RAMP = YEARS.map((year) => (year - 2021) / 29);
const LAST = YEARS.length - 1;
const sum = (list) => list.reduce((total, value) => total + value, 0);
export const gdpFactor = (gdpCase = 2) => {
  const factors = [1];
  const rates = GDP_GROWTH[gdpCase] || (Number(gdpCase) === 1 ? GDP_GROWTH.medium : GDP_GROWTH.high);
  const baseRates = GDP_GROWTH.high;
  GDP_STEPS.forEach((steps, k) => factors.push(factors[k] * Math.pow((1 + rates[k]) / (1 + baseRates[k]), steps)));
  return factors;
};
export const gdpSeries = (gdpCase) => {
  const factors = gdpFactor(gdpCase);
  return BASE.gdp.map((value, i) => value * factors[i]);
};
const runRaw = (levels, gdpCase) => {
  const mult = Object.fromEntries(SECTORS.map((sector) => [sector, RAMP.map(() => 1)]));
  const zeros = () => RAMP.map(() => 0);
  const dClean = zeros();
  const dBio = zeros();
  const oilCut = zeros();
  const coalK = zeros();
  const gasK = zeros();
  let ccs = 0;
  allLevers.forEach((lever) => {
    const effect = EFFECT[lever.id];
    if (!effect) return;
    if (lever.id === 44 || lever.id === 45) return; // whatever selected, pass 0 effect
    const current = levels[lever.id];
    const down = lever.levels.bau - current;
    const up = current - lever.levels.bau;
    RAMP.forEach((r, i) => {
      if (effect.dem) Object.keys(effect.dem).forEach((sector) => (mult[sector][i] += effect.dem[sector] * down * r));
      if (effect.clean) dClean[i] += effect.clean * up * r;
      if (effect.bio) dBio[i] += effect.bio * up * r;
      if (effect.oil) oilCut[i] += effect.oil * up * r;
      if (effect.coalK) coalK[i] += effect.coalK * up * r;
      if (effect.gasK) gasK[i] += effect.gasK * up * r;
    });
    if (effect.ccs) ccs = current - 1;
  });
  const growth = gdpFactor(gdpCase);
  const demand = Object.fromEntries(SECTORS.map((sector) => [sector, BASE.demand[sector].map((value, i) => value * Math.max(0.3, mult[sector][i]) * Math.pow(growth[i], GDP_ELASTICITY[sector]))]));
  const demandTotal = RAMP.map((_, i) => sum(SECTORS.map((sector) => demand[sector][i])));
  const supply = { coal: [], oil: [], gas: [], bio: [], clean: [] };
  const supplyTotal = [];
  const rawEmissions = [];
  RAMP.forEach((r, i) => {
    const scale = demandTotal[i] / sum(SECTORS.map((sector) => BASE.demand[sector][i]));
    const scaleTransport = (demand.Transport[i] + demand.Agriculture[i]) / (BASE.demand.Transport[i] + BASE.demand.Agriculture[i]);
    const oilBase = BASE.supply.oil[i] * scaleTransport;
    const oil = oilBase * Math.max(0.2, 1 - oilCut[i]);
    const gas = BASE.supply.gas[i] * scale * (1 + gasK[i]);
    const bio = BASE.supply.bio[i] * scale + dBio[i];
    const clean = BASE.supply.clean[i] * scale + dClean[i];
    let coal = BASE.supply.coal[i] * scale - 2.2 * dClean[i] - 0.8 * dBio[i] + 0.3 * (oilBase - oil);
    coal = Math.max(coal * (1 + coalK[i]), 0.05 * BASE.supply.coal[i] * scale);
    supply.coal.push(coal);
    supply.oil.push(oil);
    supply.gas.push(gas);
    supply.bio.push(bio);
    supply.clean.push(clean);
    supplyTotal.push(coal + oil + gas + bio + clean);
    rawEmissions.push(coal * 0.34 * (1 - 0.06 * ccs * r) + oil * 0.26 + gas * 0.2);
  });
  return { demand, demandTotal, supply, supplyTotal, rawEmissions };
};
const calibration = runRaw(levelsFor("bau"), "high").rawEmissions.map((value, i) => BASE.emis[i] / value);
const electricityMap = { Industry: "Industry", Residential: "Buildings", Commercial: "Buildings", Agriculture: "Agriculture", Others: "Transport" };
export const runModel = (levels, gdpCase = 4) => {
  const result = runRaw(levels, gdpCase);
  const emissions = result.rawEmissions.map((value, i) => value * calibration[i]);
  const cleanBase = YEARS.map((_, i) => sum(Object.values(BASE.cleanSrc).map((series) => series[i])));
  const cleanSources = Object.fromEntries(Object.entries(BASE.cleanSrc).map(([key, series]) => [key, series.map((value, i) => value * (result.supply.clean[i] / cleanBase[i]))]));
  const cleanFactor = result.supply.clean[LAST] / BASE.supply.clean[LAST];
  const coalFactor = result.supply.coal[LAST] / BASE.supply.coal[LAST];
  const capacity = BASE.cap.map((item) => ({ ...item, value: item.value * (item.name.startsWith("Coal") ? coalFactor : cleanFactor) }));
  const electricity = Object.fromEntries(Object.entries(BASE.elec).map(([key, series]) => [key, series.map((value, i) => value * (result.demand[electricityMap[key]][i] / BASE.demand[electricityMap[key]][i]))]));
  const gdp = gdpSeries(gdpCase);
  return {
    ...result,
    emissions,
    emissionsPerPerson: emissions.map((value, i) => value / BASE.pop[i]),
    cleanShare: result.supply.clean.map((value, i) => (value / result.supplyTotal[i]) * 100),
    coalShare: result.supply.coal.map((value, i) => (value / result.supplyTotal[i]) * 100),
    renewableShare: RENEWABLE_SHARE_BASE.map((value, i) => Math.min(100, value * (result.supply.clean[i] / BASE.supply.clean[i]))),
    cleanSources,
    capacity,
    electricity,
    electricityTotal: YEARS.map((_, i) => sum(Object.values(electricity).map((series) => series[i]))),
    gdp,
    intensity: result.demandTotal.map((value, i) => (value / gdp[i]) * 1000),
    energyPerPerson: result.demandTotal.map((value, i) => (value * 1000) / BASE.pop[i])
  };
};
export const integrate = (series) => {
  let total = 0;
  for (let i = 1; i < YEARS.length; i++) total += ((series[i] + series[i - 1]) / 2) * (YEARS[i] - YEARS[i - 1]);
  return total;
};
export const matchScenario = (levels) => ["s1", "bau", "s3", "s4"].find((key) => {
  const preset = levelsFor(key);
  return allLevers.filter((lever) => !lever.hidden).every((lever) => levels[lever.id] === preset[lever.id]);
}) || null;
export const cookingFor = (levels) => {
  const scenario = SCENARIOS[matchScenario(levels) || "bau"];
  return { energy: scenario.cookE, emissions: scenario.cookC };
};
const costCategories = (levels) => {
  const d = (id) => levels[id] || 0;
  return {
    "Electricity": 4500 + 2600 * d(13) + 1400 * d(18) + 1800 * d(15) + 2200 * d(11) + 900 * d(12) + 900 * d(17) + 400 * d(19) + 4000 * d(56) + 3200 * d(9) + 700 * d(5) + 500 * d(6),
    "Fossil fuels": 9500 + 900 * d(6) + 600 * d(5) - (1500 * (d(13) + d(15) + d(11))) / 3,
    "Transport": -3000 - 1500 * d(37) - 800 * d(36) - 600 * d(35) - 500 * d(34) - 300 * d(40) - 300 * d(39),
    "Buildings": 350 * d(41) + 350 * d(44) + 300 * d(45),
    "Industry": 500 * d(46) + 200 * d(47) + 200 * d(48),
    "Bioenergy": 300 * d(22) + 250 * d(24) + 150 * d(26) + 150 * d(23) + 100 * d(25) + 100 * d(27),
    "Agriculture & grid": 400 * d(52) + 300 * d(55) + 200 * d(49) + 150 * d(51) + 150 * d(57),
    "Others": 2000
  };
};
const costScale = 35232 / sum(Object.values(costCategories(levelsFor("saved"))));
export const runCosts = (levels, gdpCase = 4) => {
  const categories = Object.fromEntries(Object.entries(costCategories(levels)).map(([key, value]) => [key, value * costScale]));
  const total = sum(Object.values(categories));
  return { categories, total, gdpShare: ((total / 35232) * 1.04 * sum(BASE.gdp)) / sum(gdpSeries(gdpCase)) };
};
