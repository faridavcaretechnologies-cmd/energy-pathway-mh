import { useEffect, useMemo, useRef, useState } from "react";
import Header from "../components/layout/Header";
import Sidebar from "../components/layout/Sidebar";
import DemandTab from "../components/tabs/DemandTab";
import SupplyTab from "../components/tabs/SupplyTab";
import EmissionsTab from "../components/tabs/EmissionsTab";
import { allLevers, levelsFor } from "../data/levers";
import { matchScenario, runModel } from "../data/model";
import { YEARS } from "../data/baseData";

// In dev, src/setupProxy.js forwards this to http://82.112.234.108:3006
const API_URL = "/api/energy-demand";
const INDUSTRY_API_URL = "/api/industry";
// GDP scenarios: 1 = 10%, 2 = 8%, 3 = 6%, 4 = 4%
const GDP_SCENARIO_ID = { 1: 1, 2: 2, 3: 3, 4: 4, medium: 2, high: 4 };
const DEBOUNCE_MS = 300;
const TIMEOUT_MS = 20000;
const BAU_LEVELS = levelsFor("bau");

const isDesktop = () => typeof window !== "undefined" && window.innerWidth >= 1024;

// Request body matching http://82.112.234.108:3006/api/energy-demand
const buildBody = (levels, gdpCase) => {
  return {
    scenario: GDP_SCENARIO_ID[gdpCase] || Number(gdpCase) || 4,
    level: 0,
    levels: {
      passengerDemand: levels[34] ?? 4,
      passengerMode: levels[35] ?? 2,
      publicPrivate: levels[36] ?? 2,
      fuelShare: levels[37] ?? 2,
      freightDemand: levels[39] ?? 4,
      freightMode: levels[40] ?? 2,
      industryEfficiency: levels[46] ?? 2,
      agricultureFuelMix: levels[52] ?? 2,
      cookingFuelMix: levels[49] ?? 2
    }
  };
};

// Request body matching http://82.112.234.108:3006/api/industry
const buildIndustryBody = (levels, gdpCase) => {
  return {
    scenario: GDP_SCENARIO_ID[gdpCase] || Number(gdpCase) || 4,
    level: 0,
    levels: {
      industryProduction: levels[43] ?? 4,
      industryEfficiency: levels[46] ?? 2,
      industryFuelMix: levels[47] ?? 2,
      industryTechnologyMix: levels[48] ?? 2
    }
  };
};

// Put the API's yearly rows into the shape the charts use. Fields the API doesn't send stay local.
const applyApi = (local, api) => {
  if (!api) return local;
  const rawRows = Array.isArray(api.data) ? api.data : (api.series || (api.data && api.data.series) || null);
  if (!rawRows || !rawRows.length) return local;

  const rawIndRows = api.industryData && Array.isArray(api.industryData.data) ? api.industryData.data : null;

  const getIndustryVal = (year, fallbackVal) => {
    if (!rawIndRows) return fallbackVal;
    const exact = rawIndRows.find((r) => r.year === year);
    if (exact) return exact.Industry ?? exact.industry ?? fallbackVal;
    const prev = [...rawIndRows].filter((r) => r.year < year).pop();
    const next = rawIndRows.find((r) => r.year > year);
    if (prev && next) {
      const t = (year - prev.year) / (next.year - prev.year);
      const p = prev.Industry ?? prev.industry ?? 0;
      const n = next.Industry ?? next.industry ?? 0;
      return p + (n - p) * t;
    }
    return fallbackVal;
  };

  // Align rows to the project's model YEARS if counts differ
  const baseRows = rawRows.length === local.demandTotal.length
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
              aluminium: interp(prev.industryBreakdown?.bySubsector?.aluminium, next.industryBreakdown?.bySubsector?.aluminium)
            }
          },
          buildingsBreakdown: {
            residentialLightingAppliances: interp(prev.buildingsBreakdown?.residentialLightingAppliances, next.buildingsBreakdown?.residentialLightingAppliances),
            commercialLightingAppliances: interp(prev.buildingsBreakdown?.commercialLightingAppliances, next.buildingsBreakdown?.commercialLightingAppliances)
          },
          agricultureBreakdown: {
            electricPumps: interp(prev.agricultureBreakdown?.electricPumps, next.agricultureBreakdown?.electricPumps)
          }
        };
      });

  const rows = baseRows.map((r) => {
    const ind = getIndustryVal(r.year, r.industry ?? r.Industry);
    return {
      ...r,
      Industry: ind,
      industry: ind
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

  const supply = rows[0]?.supply ? {
    coal: col((r) => r.supply.Coal || 0),
    oil: col((r) => r.supply.Oil || 0),
    gas: col((r) => r.supply.Gas || 0),
    bio: col((r) => r.supply.Bioenergy || 0),
    clean: col((r) => r.supply.Clean || 0)
  } : local.supply;

  const supplyTotal = rows[0]?.supply
    ? rows.map((_, i) => supply.coal[i] + supply.oil[i] + supply.gas[i] + supply.bio[i] + supply.clean[i])
    : local.supplyTotal;

  const emissions = rows[0]?.emissionsMtCO2e != null
    ? col((r) => r.emissionsMtCO2e)
    : local.emissions;

  const electricity = rows[0]?.electricity ? {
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

  const electricityTotal = rows.map((_, i) =>
    electricity.Industry[i] + electricity.Residential[i] + electricity.Commercial[i] + electricity.Agriculture[i] + electricity.Others[i]
  );

  return {
    ...local,
    demand,
    demandTotal,
    electricity,
    electricityTotal,
    supply,
    supplyTotal,
    emissions,
    emissionsPerPerson: rows.map((r, i) => emissions[i] / ((r.population || local.population?.[i] || 85e6) / 1e6)),
    cleanShare: supply.clean.map((v, i) => (v / (supplyTotal[i] || 1)) * 100),
    coalShare: supply.coal.map((v, i) => (v / (supplyTotal[i] || 1)) * 100)
  };
};

const callApi = async (levels, gdpCase, signal) => {
  const body = buildBody(levels, gdpCase);
  const indBody = buildIndustryBody(levels, gdpCase);
  console.log("[API] request energy-demand", body);
  console.log("[API] request industry", indBody);
  const [res, indRes] = await Promise.all([
    fetch(API_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal }),
    fetch(INDUSTRY_API_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(indBody), signal }).catch(() => null)
  ]);
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(`${res.status} ${data && data.error ? data.error : res.statusText}`);
  const industryData = indRes && indRes.ok ? await indRes.json().catch(() => null) : null;
  console.log("[API] response energy-demand", data);
  console.log("[API] response industry", industryData);
  return { ...data, industryData };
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
  const [gdpCase, setGdpCase] = useState(4);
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