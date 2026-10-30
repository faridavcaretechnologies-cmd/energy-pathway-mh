import { useEffect, useMemo, useRef, useState } from "react";
import Header from "../components/layout/Header";
import Sidebar from "../components/layout/Sidebar";
import DemandTab from "../components/tabs/DemandTab";
import SupplyTab from "../components/tabs/SupplyTab";
import EmissionsTab from "../components/tabs/EmissionsTab";
import { allLevers, levelsFor } from "../data/levers";
import { matchScenario } from "../data/model";
import { YEARS } from "../data/baseData";

// In dev, src/setupProxy.js forwards this to http://82.112.234.108:3005
const API_URL = "/api/energy-demand";
// GDP scenarios: 1 = scenario 1, 2 = scenario 2
const GDP_SCENARIO_ID = { 1: 1, 2: 2, medium: 1, high: 2 };
const SCENARIO_LEVEL_NUM = { s1: 1, bau: 2, s3: 3, s4: 4 };
const DEBOUNCE_MS = 300;
const TIMEOUT_MS = 20000;
const BAU_LEVELS = levelsFor("bau");

const isDesktop = () => typeof window !== "undefined" && window.innerWidth >= 1024;

// Request body matching http://82.112.234.108:3005/api/energy-demand
const buildBody = (levels, gdpCase) => {
  const scenarioKey = matchScenario(levels);
  const scenarioLevel = SCENARIO_LEVEL_NUM[scenarioKey] || 4;
  return {
    scenario: GDP_SCENARIO_ID[gdpCase] || (Number(gdpCase) === 2 ? 2 : 1),
    level: scenarioLevel,
    levels: {
      gridReliability: 2,
      passengerDemand: levels[34] ?? 1,
      passengerMode: levels[35] ?? 1,
      publicPrivate: levels[36] ?? 1,
      fuelShare: levels[37] ?? 1,
      freightDemand: levels[39] ?? 1,
      freightMode: levels[40] ?? 1,
      residentialUrbanPlanning: levels[41] ?? 1,
      residentialSmartShare: levels[42] ?? 1,
      residentialEfficiency: levels[43] ?? 1,
      commercialSmartShare: 0,
      commercialEfficiency: 0,
      solarWaterHeater: levels[19] ?? 1,
      temperatureRise: levels[50] ?? 1,
      industryEfficiency: levels[46] ?? 1,
      industryCementFuel: levels[47] ?? 1,
      industrySteelFuel: levels[48] ?? 1,
      agricultureDemand: levels[51] ?? 1,
      agricultureFuelMix: levels[52] ?? 1,
      cookingFuelMix: levels[49] ?? 1,
      gasPowerStations: levels[5] ?? 1,
      coalPowerStations: levels[6] ?? 1,
      coalEfficiency: levels[7] ?? 1,
      ccsTechnology: levels[9] ?? 1,
      ccsPowerStations: levels[9] ?? 1,
      ccsFuelMix: levels[10] ?? 1,
      nuclear: levels[11] ?? 1,
      largeHydro: levels[12] ?? 1,
      solarPV: levels[13] ?? 1,
      concentratedSolar: 1,
      onshoreWind: levels[15] ?? 1,
      offshoreWind: levels[16] ?? 1,
      smallHydro: levels[17] ?? 1,
      rooftopSolar: levels[18] ?? 1,
      electricityTrade: 1,
      landUse: 1,
      biomassResidueProduction: levels[22] ?? 1,
      biomassResidueUse: levels[23] ?? 1,
      biofuelProduction: levels[24] ?? 1,
      algaeBiofuel: levels[25] ?? 1,
      wasteToEnergy: levels[26] ?? 1,
      hydrogenProduction: levels[27] ?? 1,
      domesticGasProduction: 1,
      domesticCoalProduction: 1,
      domesticOilProduction: 1,
      transmissionDistributionLosses: levels[55] ?? 1,
      energyStorage: levels[56] ?? 1
    }
  };
};

// Function to generate completely empty/zero data structure
const makeEmptyResult = () => {
  const zeros = YEARS.map(() => 0);
  return {
    demand: {
      Industry: [...zeros],
      Transport: [...zeros],
      Buildings: [...zeros],
      Agriculture: [...zeros],
      Cooking: [...zeros]
    },
    demandTotal: [...zeros],
    electricity: {
      Industry: [...zeros],
      Residential: [...zeros],
      Commercial: [...zeros],
      Agriculture: [...zeros],
      Others: [...zeros]
    },
    electricityTotal: [...zeros],
    supply: {
      coal: [...zeros],
      oil: [...zeros],
      gas: [...zeros],
      bio: [...zeros],
      clean: [...zeros]
    },
    supplyTotal: [...zeros],
    cleanSources: {
      Solar: [...zeros],
      Nuclear: [...zeros],
      Hydro: [...zeros],
      Wind: [...zeros]
    },
    emissions: [...zeros],
    emissionsPerPerson: [...zeros],
    cleanShare: [...zeros],
    coalShare: [...zeros],
    renewableShare: [...zeros],
    gdp: [...zeros],
    intensity: [...zeros],
    energyPerPerson: [...zeros],
    capacity: []
  };
};

// Put the API's yearly rows into the shape the charts use. If no data, return 0 for all fields.
const parseApiResponse = (api) => {
  const empty = makeEmptyResult();
  if (!api) return empty;
  const rawRows = Array.isArray(api.data) ? api.data : (Array.isArray(api.series) ? api.series : null);
  if (!rawRows || !rawRows.length) return empty;

  // Align rows to the project's model YEARS if counts differ
  const rows = rawRows.length === YEARS.length
    ? rawRows
    : YEARS.map((year) => {
        const exact = rawRows.find((r) => r.year === year);
        if (exact) return exact;
        const prev = [...rawRows].filter((r) => r.year < year).pop();
        const next = rawRows.find((r) => r.year > year);
        if (!prev) return next || { year };
        if (!next) return prev || { year };
        const t = (year - prev.year) / (next.year - prev.year);
        const interp = (a, b) => (typeof a === "number" && typeof b === "number" ? a + (b - a) * t : (a ?? b ?? 0));
        return {
          year,
          Industry: interp(prev.Industry ?? prev.industry, next.Industry ?? next.industry),
          Transport: interp(prev.Transport ?? prev.transport, next.Transport ?? next.transport),
          Buildings: interp(prev.Buildings ?? prev.buildings, next.Buildings ?? next.buildings),
          Agriculture: interp(prev.Agriculture ?? prev.agriculture ?? prev["Pumps & Tractors"], next.Agriculture ?? next.agriculture ?? next["Pumps & Tractors"]),
          Cooking: interp(prev.Cooking ?? prev.cooking, next.Cooking ?? next.cooking),
          industry: interp(prev.industry ?? prev.Industry, next.industry ?? next.Industry),
          transport: interp(prev.transport ?? prev.Transport, next.transport ?? next.Transport),
          buildings: interp(prev.buildings ?? prev.Buildings, next.buildings ?? next.Buildings),
          agriculture: interp(prev.agriculture ?? prev["Pumps & Tractors"], next.agriculture ?? next["Pumps & Tractors"]),
          cooking: interp(prev.cooking ?? prev.Cooking, next.cooking ?? next.Cooking),
          totalEmissions: interp(prev.totalEmissions ?? prev.emissionsMtCO2e ?? prev.emissions, next.totalEmissions ?? next.emissionsMtCO2e ?? next.emissions),
          perCapitaEmissions: interp(prev.perCapitaEmissions, next.perCapitaEmissions),
          supplyBalance: prev.supplyBalance && next.supplyBalance ? {
            coal: interp(prev.supplyBalance.coal, next.supplyBalance.coal),
            oil: interp(prev.supplyBalance.oil, next.supplyBalance.oil),
            gas: interp(prev.supplyBalance.gas, next.supplyBalance.gas),
            bio: interp(prev.supplyBalance.bio, next.supplyBalance.bio),
            clean: interp(prev.supplyBalance.clean, next.supplyBalance.clean),
            solar: interp(prev.supplyBalance.solar ?? prev.supplyBalance.Solar, next.supplyBalance.solar ?? next.supplyBalance.Solar),
            nuclear: interp(prev.supplyBalance.nuclear ?? prev.supplyBalance.Nuclear, next.supplyBalance.nuclear ?? next.supplyBalance.Nuclear),
            hydro: interp(prev.supplyBalance.hydro ?? prev.supplyBalance.Hydro, next.supplyBalance.hydro ?? next.supplyBalance.Hydro),
            wind: interp(prev.supplyBalance.wind ?? prev.supplyBalance.Wind, next.supplyBalance.wind ?? next.supplyBalance.Wind)
          } : (prev.supplyBalance || next.supplyBalance),
          electricityDemand: prev.electricityDemand && next.electricityDemand ? {
            industry: interp(prev.electricityDemand.industry, next.electricityDemand.industry),
            residential: interp(prev.electricityDemand.residential, next.electricityDemand.residential),
            commercial: interp(prev.electricityDemand.commercial, next.electricityDemand.commercial),
            agriculture: interp(prev.electricityDemand.agriculture, next.electricityDemand.agriculture),
            other: interp(prev.electricityDemand.other ?? prev.electricityDemand.Others, next.electricityDemand.other ?? next.electricityDemand.Others),
            total: interp(prev.electricityDemand.total, next.electricityDemand.total)
          } : (prev.electricityDemand || next.electricityDemand)
        };
      });

  const col = (fn) => rows.map(fn);

  // Demand
  const demand = {
    Industry: col((r) => Number(r.industry ?? r.Industry ?? 0)),
    Transport: col((r) => Number(r.transport ?? r.Transport ?? 0)),
    Buildings: col((r) => Number(r.buildings ?? r.Buildings ?? 0)),
    Agriculture: col((r) => Number(r.agriculture ?? r["Pumps & Tractors"] ?? 0)),
    Cooking: col((r) => Number(r.cooking ?? r.Cooking ?? 0))
  };
  const demandTotal = YEARS.map((_, i) =>
    demand.Industry[i] + demand.Transport[i] + demand.Buildings[i] + demand.Agriculture[i] + demand.Cooking[i]
  );

  // Supply
  const row2050 = rawRows.find((r) => r.year === 2050) || rawRows[rawRows.length - 1];
  const hasSupplyBalance = rows.some((r) => r.supplyBalance != null);
  const supply = hasSupplyBalance ? {
    coal: col((r) => Number(r.supplyBalance?.coal ?? 0)),
    oil: col((r) => Number(r.supplyBalance?.oil ?? 0)),
    gas: col((r) => Number(r.supplyBalance?.gas ?? 0)),
    bio: col((r) => Number(r.supplyBalance?.bio ?? 0)),
    clean: col((r) => Number(r.supplyBalance?.clean ?? 0))
  } : row2050?.supplyBalance ? {
    coal: YEARS.map((_, i) => Number(row2050.supplyBalance.coal ?? 0) * ((YEARS[i] - 2021) / 29)),
    oil: YEARS.map((_, i) => Number(row2050.supplyBalance.oil ?? 0) * ((YEARS[i] - 2021) / 29)),
    gas: YEARS.map((_, i) => Number(row2050.supplyBalance.gas ?? 0) * ((YEARS[i] - 2021) / 29)),
    bio: YEARS.map((_, i) => Number(row2050.supplyBalance.bio ?? 0) * ((YEARS[i] - 2021) / 29)),
    clean: YEARS.map((_, i) => Number(row2050.supplyBalance.clean ?? 0) * ((YEARS[i] - 2021) / 29))
  } : empty.supply;

  const supplyTotal = YEARS.map((_, i) =>
    supply.coal[i] + supply.oil[i] + supply.gas[i] + supply.bio[i] + supply.clean[i]
  );

  // Clean sources
  const sb2050 = row2050?.supplyBalance;
  const hasCleanBreakdown = rows.some((r) => r.supplyBalance && (r.supplyBalance.solar != null || r.supplyBalance.nuclear != null || r.supplyBalance.hydro != null || r.supplyBalance.wind != null));
  let cleanSources = {
    Solar: col((r) => Number(r.supplyBalance?.solar ?? r.supplyBalance?.Solar ?? 0)),
    Nuclear: col((r) => Number(r.supplyBalance?.nuclear ?? r.supplyBalance?.Nuclear ?? 0)),
    Hydro: col((r) => Number(r.supplyBalance?.hydro ?? r.supplyBalance?.Hydro ?? 0)),
    Wind: col((r) => Number(r.supplyBalance?.wind ?? r.supplyBalance?.Wind ?? 0))
  };

  if (!hasCleanBreakdown && sb2050 && (sb2050.solar != null || sb2050.nuclear != null || sb2050.hydro != null || sb2050.wind != null)) {
    cleanSources = {
      Solar: YEARS.map((_, i) => Number(sb2050.solar ?? sb2050.Solar ?? 0) * ((YEARS[i] - 2021) / 29)),
      Nuclear: YEARS.map((_, i) => Number(sb2050.nuclear ?? sb2050.Nuclear ?? 0) * ((YEARS[i] - 2021) / 29)),
      Hydro: YEARS.map((_, i) => Number(sb2050.hydro ?? sb2050.Hydro ?? 0) * ((YEARS[i] - 2021) / 29)),
      Wind: YEARS.map((_, i) => Number(sb2050.wind ?? sb2050.Wind ?? 0) * ((YEARS[i] - 2021) / 29))
    };
  }

  // Electricity
  const electricity = {
    Industry: col((r) => Number(r.electricityDemand?.industry ?? 0)),
    Residential: col((r) => Number(r.electricityDemand?.residential ?? 0)),
    Commercial: col((r) => Number(r.electricityDemand?.commercial ?? 0)),
    Agriculture: col((r) => Number(r.electricityDemand?.agriculture ?? 0)),
    Others: col((r) => Number(r.electricityDemand?.other ?? r.electricityDemand?.Others ?? 0))
  };
  const electricityTotal = col((r, i) =>
    Number(
      r.electricityDemand?.total ??
      (electricity.Industry[i] + electricity.Residential[i] + electricity.Commercial[i] + electricity.Agriculture[i] + electricity.Others[i])
    )
  );

  // Emissions
  const emissions = col((r) => Number(r.totalEmissions ?? r.emissionsMtCO2e ?? r.emissions ?? 0));
  const emissionsPerPerson = col((r) => Number(r.perCapitaEmissions ?? 0));

  return {
    demand,
    demandTotal,
    electricity,
    electricityTotal,
    supply,
    supplyTotal,
    cleanSources,
    emissions,
    emissionsPerPerson,
    cleanShare: supply.clean.map((v, i) => (supplyTotal[i] ? (v / supplyTotal[i]) * 100 : 0)),
    coalShare: supply.coal.map((v, i) => (supplyTotal[i] ? (v / supplyTotal[i]) * 100 : 0)),
    renewableShare: supply.clean.map((v, i) => (supplyTotal[i] ? (v / supplyTotal[i]) * 100 : 0)),
    gdp: empty.gdp,
    intensity: empty.intensity,
    energyPerPerson: empty.energyPerPerson,
    capacity: []
  };
};

const callApi = async (levels, gdpCase, signal) => {
  const body = buildBody(levels, gdpCase);
  console.log("[API] request energy-demand", body);
  let res = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal
  });
  let data = await res.json().catch(() => null);

  // If the backend validator rejects an unknown or invalid setting, prune it and retry seamlessly
  while (!res.ok && data && data.error && (data.error.includes("Unknown transport setting:") || data.error.includes("Invalid building setting"))) {
    let unknownKey = null;
    if (data.error.includes("Unknown transport setting:")) {
      unknownKey = data.error.split("Unknown transport setting:")[1]?.trim();
    } else if (data.error.includes("Invalid building setting")) {
      const match = data.error.match(/Invalid building setting\s+([a-zA-Z0-9_]+)/);
      unknownKey = match ? match[1] : null;
    }
    if (!unknownKey || !(unknownKey in body.levels)) break;
    console.warn(`[API] Pruning rejected setting '${unknownKey}' and retrying`);
    delete body.levels[unknownKey];
    res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal
    });
    data = await res.json().catch(() => null);
  }

  if (!res.ok) throw new Error(`${res.status} ${data && data.error ? data.error : res.statusText}`);
  console.log("[API] response energy-demand", data);
  return data;
};

const statusStyles = {
  loading: { dot: "#F59E0B", bg: "#FFFBEB", border: "#FDE68A" },
  ok: { dot: "#16A34A", bg: "#F0FDF4", border: "#BBF7D0" },
  error: { dot: "#DC2626", bg: "#FEF2F2", border: "#FECACA" }
};

const ApiStatus = ({ status, error }) => {
  const style = statusStyles[status];
  const text = status === "loading" ? "Loading data from API…" : status === "ok" ? "Showing data from API" : `API error: ${error}. Showing 0 values.`;
  return (
    <div className="mb-[12px] flex items-center gap-[8px] rounded-[8px] border px-[12px] py-[8px] text-[13px] text-[#0F1B24]" style={{ background: style.bg, borderColor: style.border }} role="status">
      <span className={`h-[8px] w-[8px] shrink-0 rounded-full ${status === "loading" ? "animate-pulse" : ""}`} style={{ background: style.dot }} />
      {text}
    </div>
  );
};

const HomePage = () => {
  const [activeTab, setActiveTab] = useState("demand");
  const [sidebarOpen, setSidebarOpen] = useState(isDesktop);
  const [levels, setLevels] = useState(() => levelsFor("bau"));
  const [gdpCase, setGdpCase] = useState(2);
  const [apiData, setApiData] = useState(null);
  const [apiBau, setApiBau] = useState(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const bauCache = useRef({}); // BAU result per GDP case, fetched once

  // Call the API on every lever / GDP / scenario change.
  // Waits 300 ms so several quick clicks send one request; cancels older requests.
  useEffect(() => {
    const controller = new AbortController();
    let timedOut = false;
    setStatus("loading");
    const timeout = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, DEBOUNCE_MS + TIMEOUT_MS);
    const timer = setTimeout(async () => {
      try {
        const isBau = matchScenario(levels) === "bau";
        const cachedBau = bauCache.current[gdpCase];
        const [current, bau] = await Promise.all([
          callApi(levels, gdpCase, controller.signal),
          isBau || cachedBau ? null : callApi(BAU_LEVELS, gdpCase, controller.signal)
        ]);
        const bauData = isBau ? current : cachedBau || bau;
        bauCache.current[gdpCase] = bauData;
        setApiData(current);
        setApiBau(bauData);
        setStatus("ok");
        setError("");
      } catch (err) {
        if (err.name === "AbortError" && !timedOut) return; // replaced by a newer request
        const message = timedOut ? `no response after ${TIMEOUT_MS / 1000}s` : err.message;
        console.error("[API] failed, showing 0:", message);
        setApiData(null);
        setApiBau(null);
        setStatus("error");
        setError(message);
      } finally {
        clearTimeout(timeout);
      }
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      clearTimeout(timeout);
      controller.abort();
    };
  }, [levels, gdpCase]);

  const result = useMemo(() => parseApiResponse(apiData), [apiData]);
  const bau = useMemo(() => parseApiResponse(apiBau), [apiBau]);
  const scenarioKey = matchScenario(levels);
  const changedCount = allLevers.filter((lever) => levels[lever.id] !== lever.levels.bau).length;
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0 });
  };
  return (
    <div className="min-h-screen">
      <Header activeTab={activeTab} onTabChange={handleTabChange} onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} onReset={() => setLevels(levelsFor("bau"))} changedCount={changedCount} />
      <Sidebar isOpen={sidebarOpen} levels={levels} gdpCase={gdpCase} scenarioKey={scenarioKey} changedCount={changedCount} onLeverChange={(id, level) => setLevels((current) => ({ ...current, [id]: level }))} onGdpChange={setGdpCase} onScenarioChange={(key) => setLevels(levelsFor(key))} onClose={() => setSidebarOpen(false)} />
      <main className={`main_content ${sidebarOpen ? "lg:pl-[360px]" : ""}`}>
        <ApiStatus status={status} error={error} />
        <div className={`transition-opacity ${status === "loading" ? "opacity-60" : ""}`}>
          {activeTab === "demand" && <DemandTab result={result} levels={levels} />}
          {activeTab === "supply" && <SupplyTab result={result} levels={levels} />}
          {activeTab === "emissions" && <EmissionsTab result={result} bau={bau} levels={levels} gdpCase={gdpCase} scenarioKey={scenarioKey} />}
        </div>
      </main>
    </div>
  );
};
export default HomePage;