import { useEffect, useMemo, useRef, useState } from "react";
import Header from "../components/layout/Header";
import Sidebar from "../components/layout/Sidebar";
import DemandTab from "../components/tabs/DemandTab";
import SupplyTab from "../components/tabs/SupplyTab";
import EmissionsTab from "../components/tabs/EmissionsTab";
import { allLevers, levelsFor } from "../data/levers";
import { matchScenario, runModel } from "../data/model";
import { BASE, YEARS } from "../data/baseData";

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

// Put the API's yearly rows into the shape the charts use. Fields the API doesn't send stay local.
const applyApi = (local, api) => {
  if (!api) return local;
  const rawRows = Array.isArray(api.data) ? api.data : (api.series || (api.data && api.data.series) || null);
  if (!rawRows || !rawRows.length) return local;

  // Align rows to the project's model YEARS if counts differ
  const rows = rawRows.length === local.demandTotal.length
    ? rawRows
    : YEARS.map((year) => {
        const exact = rawRows.find((r) => r.year === year);
        if (exact) return exact;
        const prev = [...rawRows].filter((r) => r.year < year).pop();
        const next = rawRows.find((r) => r.year > year);
        if (!prev) return next;
        if (!next) return prev;
        const t = (year - prev.year) / (next.year - prev.year);
        const interp = (a, b) => (typeof a === "number" && typeof b === "number" ? a + (b - a) * t : (a ?? b));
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
          industryBreakdown: {
            bySubsector: {
              cement: interp(prev.industryBreakdown?.bySubsector?.cement, next.industryBreakdown?.bySubsector?.cement),
              ironSteel: interp(prev.industryBreakdown?.bySubsector?.ironSteel, next.industryBreakdown?.bySubsector?.ironSteel),
              fertilizer: interp(prev.industryBreakdown?.bySubsector?.fertilizer, next.industryBreakdown?.bySubsector?.fertilizer),
              aluminium: interp(prev.industryBreakdown?.bySubsector?.aluminium, next.industryBreakdown?.bySubsector?.aluminium)
            }
          },
          buildingsBreakdown: {
            residentialLightingAppliances: interp(prev.buildingsBreakdown?.residentialLightingAppliances, next.buildingsBreakdown?.residentialLightingAppliances),
            commercialLightingAppliances: interp(prev.buildingsBreakdown?.commercialLightingAppliances, next.buildingsBreakdown?.commercialLightingAppliances)
          },
          agricultureBreakdown: {
            electricPumps: interp(prev.agricultureBreakdown?.electricPumps, next.agricultureBreakdown?.electricPumps)
          },
          electricityDemand: prev.electricityDemand && next.electricityDemand ? {
            industry: interp(prev.electricityDemand.industry, next.electricityDemand.industry),
            residential: interp(prev.electricityDemand.residential, next.electricityDemand.residential),
            commercial: interp(prev.electricityDemand.commercial, next.electricityDemand.commercial),
            agriculture: interp(prev.electricityDemand.agriculture, next.electricityDemand.agriculture),
            other: interp(prev.electricityDemand.other ?? prev.electricityDemand.Others, next.electricityDemand.other ?? next.electricityDemand.Others),
            total: interp(prev.electricityDemand.total, next.electricityDemand.total)
          } : (prev.electricityDemand || next.electricityDemand),
          totalEmissions: interp(prev.totalEmissions ?? prev.emissionsMtCO2e ?? prev.emissions, next.totalEmissions ?? next.emissionsMtCO2e ?? next.emissions),
          perCapitaEmissions: interp(prev.perCapitaEmissions, next.perCapitaEmissions)
        };
      });

  const col = (fn) => rows.map(fn);

  // Read sectors from API response rows:
  const demand = {
    Industry: col((r) => r.industry ?? r.Industry ?? local.demand.Industry[0]),
    Transport: col((r) => r.transport ?? r.Transport ?? local.demand.Transport[0]),
    Buildings: col((r) => r.buildings ?? r.Buildings ?? local.demand.Buildings[0]),
    Agriculture: col((r) => r.agriculture ?? r["Pumps & Tractors"] ?? local.demand.Agriculture[0]),
    Cooking: col((r) => r.cooking ?? r.Cooking ?? local.demand.Cooking[0])
  };

  const demandTotal = rows.map((_, i) =>
    demand.Industry[i] + demand.Transport[i] + demand.Buildings[i] + demand.Agriculture[i] + demand.Cooking[i]
  );

  const row2050 = rawRows.find((r) => r.year === 2050) || rawRows[rawRows.length - 1];
  const hasSupplyBalance = Boolean(row2050?.supplyBalance);

  const supply = hasSupplyBalance && rawRows.length === YEARS.length ? {
    coal: col((r) => r.supplyBalance?.coal ?? 0),
    oil: col((r) => r.supplyBalance?.oil ?? 0),
    gas: col((r) => r.supplyBalance?.gas ?? 0),
    bio: col((r) => r.supplyBalance?.bio ?? 0),
    clean: col((r) => r.supplyBalance?.clean ?? 0)
  } : hasSupplyBalance ? {
    coal: YEARS.map((_, i) => local.supply.coal[0] + (row2050.supplyBalance.coal - local.supply.coal[0]) * ((YEARS[i] - 2021) / 29)),
    oil: YEARS.map((_, i) => local.supply.oil[0] + (row2050.supplyBalance.oil - local.supply.oil[0]) * ((YEARS[i] - 2021) / 29)),
    gas: YEARS.map((_, i) => local.supply.gas[0] + (row2050.supplyBalance.gas - local.supply.gas[0]) * ((YEARS[i] - 2021) / 29)),
    bio: YEARS.map((_, i) => local.supply.bio[0] + (row2050.supplyBalance.bio - local.supply.bio[0]) * ((YEARS[i] - 2021) / 29)),
    clean: YEARS.map((_, i) => local.supply.clean[0] + (row2050.supplyBalance.clean - local.supply.clean[0]) * ((YEARS[i] - 2021) / 29))
  } : rows[0]?.supply ? {
    coal: col((r) => r.supply.Coal || 0),
    oil: col((r) => r.supply.Oil || 0),
    gas: col((r) => r.supply.Gas || 0),
    bio: col((r) => r.supply.Bioenergy || 0),
    clean: col((r) => r.supply.Clean || 0)
  } : local.supply;

  const supplyTotal = hasSupplyBalance || rows[0]?.supply
    ? YEARS.map((_, i) => supply.coal[i] + supply.oil[i] + supply.gas[i] + supply.bio[i] + supply.clean[i])
    : local.supplyTotal;

  const hasTotalEmissions = Boolean(
    rows[0]?.totalEmissions != null || rows[0]?.emissionsMtCO2e != null || rows[0]?.emissions != null
  );
  const emissions = hasTotalEmissions && rawRows.length === YEARS.length
    ? col((r) => r.totalEmissions ?? r.emissionsMtCO2e ?? r.emissions ?? 0)
    : row2050?.totalEmissions != null
    ? YEARS.map((_, i) => local.emissions[0] + (row2050.totalEmissions - local.emissions[0]) * ((YEARS[i] - 2021) / 29))
    : rows[0]?.emissionsMtCO2e != null
    ? col((r) => r.emissionsMtCO2e)
    : local.emissions;

  const hasPerCapitaEmissions = Boolean(rows[0]?.perCapitaEmissions != null);
  const emissionsPerPerson = hasPerCapitaEmissions && rawRows.length === YEARS.length
    ? col((r) => r.perCapitaEmissions ?? 0)
    : row2050?.perCapitaEmissions != null
    ? YEARS.map((_, i) => {
        const start = local.emissionsPerPerson?.[0] ?? (local.emissions[0] / (BASE.pop[0] || 85));
        const end = row2050.perCapitaEmissions;
        return start + (end - start) * ((YEARS[i] - 2021) / 29);
      })
    : rows.map((r, i) => (r.perCapitaEmissions != null ? r.perCapitaEmissions : emissions[i] / (BASE.pop[i] || 85)));

  const hasElecDemand = rows[0]?.electricityDemand != null;
  const electricity = hasElecDemand ? {
    Industry: col((r) => r.electricityDemand?.industry ?? 0),
    Residential: col((r) => r.electricityDemand?.residential ?? 0),
    Commercial: col((r) => r.electricityDemand?.commercial ?? 0),
    Agriculture: col((r) => r.electricityDemand?.agriculture ?? 0),
    Others: col((r) => r.electricityDemand?.other ?? r.electricityDemand?.Others ?? 0)
  } : rows[0]?.electricity ? {
    Industry: col((r) => r.electricity.Industry || 0),
    Residential: col((r) => r.electricity.Residential || 0),
    Commercial: col((r) => r.electricity.Commercial || 0),
    Agriculture: col((r) => r.electricity.Agriculture || 0),
    Others: col((r) => (r.electricity.Transport || 0) + (r.electricity.Cooking || 0) + (r.electricity.Telecom || 0))
  } : {
    Industry: col((r, i) => (r.industryBreakdown?.bySubsector?.cement || 0) * 0.2 + (r.industryBreakdown?.bySubsector?.aluminium || 0) * 0.8 || local.electricity.Industry[i]),
    Residential: col((r, i) => r.buildingsBreakdown?.residentialLightingAppliances || local.electricity.Residential[i]),
    Commercial: col((r, i) => r.buildingsBreakdown?.commercialLightingAppliances || local.electricity.Commercial[i]),
    Agriculture: col((r, i) => r.agricultureBreakdown?.electricPumps || local.electricity.Agriculture[i]),
    Others: local.electricity.Others
  };

  const electricityTotal = hasElecDemand
    ? col((r) => r.electricityDemand?.total ?? (
        (r.electricityDemand?.industry || 0) +
        (r.electricityDemand?.residential || 0) +
        (r.electricityDemand?.commercial || 0) +
        (r.electricityDemand?.agriculture || 0) +
        (r.electricityDemand?.other || 0)
      ))
    : rows.map((_, i) =>
        electricity.Industry[i] + electricity.Residential[i] + electricity.Commercial[i] + electricity.Agriculture[i] + electricity.Others[i]
      );

  const sb = row2050?.supplyBalance;
  const hasCleanBreakdown = Boolean(
    sb && (sb.solar != null || sb.nuclear != null || sb.wind != null || sb.hydro != null)
  );

  const cleanSources = hasCleanBreakdown && rawRows.length === YEARS.length ? {
    Solar: col((r) => r.supplyBalance?.solar ?? r.supplyBalance?.Solar ?? 0),
    Nuclear: col((r) => r.supplyBalance?.nuclear ?? r.supplyBalance?.Nuclear ?? 0),
    Hydro: col((r) => r.supplyBalance?.hydro ?? r.supplyBalance?.Hydro ?? 0),
    Wind: col((r) => r.supplyBalance?.wind ?? r.supplyBalance?.Wind ?? 0)
  } : hasCleanBreakdown ? {
    Solar: YEARS.map((_, i) => {
      const start = local.cleanSources?.Solar?.[0] ?? BASE.cleanSrc.Solar[0];
      const end = Number(sb.solar ?? sb.Solar ?? 91);
      return start + (end - start) * ((YEARS[i] - 2021) / 29);
    }),
    Nuclear: YEARS.map((_, i) => {
      const start = local.cleanSources?.Nuclear?.[0] ?? BASE.cleanSrc.Nuclear[0];
      const end = Number(sb.nuclear ?? sb.Nuclear ?? 69);
      return start + (end - start) * ((YEARS[i] - 2021) / 29);
    }),
    Hydro: YEARS.map((_, i) => {
      const start = local.cleanSources?.Hydro?.[0] ?? BASE.cleanSrc.Hydro[0];
      const end = Number(sb.hydro ?? sb.Hydro ?? 9);
      return start + (end - start) * ((YEARS[i] - 2021) / 29);
    }),
    Wind: YEARS.map((_, i) => {
      const start = local.cleanSources?.Wind?.[0] ?? BASE.cleanSrc.Wind[0];
      const end = Number(sb.wind ?? sb.Wind ?? 9);
      return start + (end - start) * ((YEARS[i] - 2021) / 29);
    })
  } : hasSupplyBalance ? {
    Solar: YEARS.map((_, i) => (local.cleanSources?.Solar?.[i] ?? BASE.cleanSrc.Solar[i]) * (supply.clean[i] / (local.supply.clean[i] || 1))),
    Nuclear: YEARS.map((_, i) => (local.cleanSources?.Nuclear?.[i] ?? BASE.cleanSrc.Nuclear[i]) * (supply.clean[i] / (local.supply.clean[i] || 1))),
    Hydro: YEARS.map((_, i) => (local.cleanSources?.Hydro?.[i] ?? BASE.cleanSrc.Hydro[i]) * (supply.clean[i] / (local.supply.clean[i] || 1))),
    Wind: YEARS.map((_, i) => (local.cleanSources?.Wind?.[i] ?? BASE.cleanSrc.Wind[i]) * (supply.clean[i] / (local.supply.clean[i] || 1)))
  } : local.cleanSources;

  return {
    ...local,
    demand,
    demandTotal,
    electricity,
    electricityTotal,
    supply,
    supplyTotal,
    cleanSources,
    emissions,
    emissionsPerPerson,
    cleanShare: supply.clean.map((v, i) => (v / (supplyTotal[i] || 1)) * 100),
    coalShare: supply.coal.map((v, i) => (v / (supplyTotal[i] || 1)) * 100)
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
  const text = status === "loading" ? "Loading data from API…" : status === "ok" ? "Showing data from API" : `API error: ${error}. Showing local estimate instead.`;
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
        console.error("[API] failed, showing local numbers:", message);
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

  const result = useMemo(() => applyApi(runModel(levels, gdpCase), apiData), [levels, gdpCase, apiData]);
  const bau = useMemo(() => applyApi(runModel(BAU_LEVELS, gdpCase), apiBau), [gdpCase, apiBau]);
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