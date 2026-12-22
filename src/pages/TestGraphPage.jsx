import { useEffect, useMemo, useState } from "react";
import Sidebar from "../components/layout/Sidebar";
import { BoltIcon, MenuIcon, ResetIcon } from "../components/common/Icons";
import ChartCard from "../components/charts3d/ChartCard";
import Custom3DBar from "../components/charts3d/Custom3DBar";
import Custom3DStackedBar from "../components/charts3d/Custom3DStackedBar";
import Custom3DStackedArea from "../components/charts3d/Custom3DStackedArea";
import GradientLineChart from "../components/charts3d/GradientLineChart";
import {
  DEMAND_SECTOR_ORDER,
  ELECTRICITY_SECTOR_ORDER
} from "../components/charts3d/chartTheme";
import { allLevers, levelsFor } from "../data/levers";
import { matchScenario } from "../data/model";
import { YEARS } from "../data/baseData";
import { callApi, parseApiResponse } from "./HomePage";

const DEBOUNCE_MS = 300;
const TIMEOUT_MS = 20000;

const isDesktop = () =>
  typeof window !== "undefined" && window.innerWidth >= 1024;

const statusStyles = {
  loading: { dot: "#F59E0B", bg: "#FFFBEB", border: "#FDE68A" },
  ok: { dot: "#16A34A", bg: "#F0FDF4", border: "#BBF7D0" },
  error: { dot: "#DC2626", bg: "#FEF2F2", border: "#FECACA" }
};

// Compact header icons matching reference aesthetic at dashboard scale
const BarMiniIcon = () => (
  <svg width="16" height="16" viewBox="0 0 18 18" fill="none" aria-hidden="true">
    <rect x="2" y="10" width="3.5" height="6" rx="1" fill="currentColor" />
    <rect x="7.25" y="6.5" width="3.5" height="9.5" rx="1" fill="currentColor" />
    <rect x="12.5" y="2.5" width="3.5" height="13.5" rx="1" fill="currentColor" />
  </svg>
);

const BoltMiniIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M13 2L4 14h7l-1 8 10-12h-7l0-8z" />
  </svg>
);

const LeafMiniIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
    <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
  </svg>
);

const TestGraphPage = () => {
  const [sidebarOpen, setSidebarOpen] = useState(isDesktop);
  const [levels, setLevels] = useState(() => levelsFor("bau"));
  const [gdpCase, setGdpCase] = useState(2);
  const [apiData, setApiData] = useState(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth < 1024) setSidebarOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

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
        const current = await callApi(levels, gdpCase, controller.signal);
        setApiData(current);
        setStatus("ok");
        setError("");
      } catch (err) {
        if (err.name === "AbortError" && !timedOut) return;
        const message = timedOut
          ? `no response after ${TIMEOUT_MS / 1000}s`
          : err.message;
        console.error("[TestGraph API] failed, showing 0:", message);
        setApiData(null);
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
  const scenarioKey = matchScenario(levels);
  const changedCount = allLevers.filter(
    (lever) => !lever.hidden && levels[lever.id] !== lever.levels.bau
  ).length;

  // Preserve exact Maharashtra electricityBySector mapping used in DemandTab
  const electricityBySector = useMemo(() => {
    const elec = result.electricity || {};
    const hasCooking =
      Array.isArray(elec.Cooking) && elec.Cooking.some((v) => Number(v) > 0);
    return {
      ...(hasCooking ? { Cooking: elec.Cooking } : {}),
      Buildings: (elec.Residential || []).map(
        (v, i) => (Number(v) || 0) + (Number(elec.Commercial?.[i]) || 0)
      ),
      Agriculture: elec.Agriculture || [],
      Transport: elec.Others || [],
      Industry: elec.Industry || []
    };
  }, [result.electricity]);

  const style = statusStyles[status];
  const statusText =
    status === "loading"
      ? "Loading live data from API…"
      : status === "ok"
      ? "Showing live data from Maharashtra API"
      : `API error: ${error}. Showing 0 values.`;

  return (
    <div className="min-h-screen bg-[#F4F6F8]">
      <header className="app_header">
        <button
          type="button"
          className="icon_button"
          onClick={() => setSidebarOpen((open) => !open)}
          aria-label="Toggle sidebar"
        >
          <MenuIcon />
        </button>
        <div className="header_brand">
          <span className="header_logo">
            <BoltIcon />
          </span>
          <div className="hidden min-w-0 sm:block">
            <p className="truncate text-[14px] font-bold leading-[1.2] text-[#222222] lg:text-[16px]">
              Maharashtra
            </p>
            <p className="truncate text-[11px] font-bold text-[#6B7681] lg:text-[12px]">
              State Energy Calculator
            </p>
          </div>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <span className="location_tag hidden sm:flex">2.5D Chart Preview</span>
          <button
            type="button"
            className="outline_button hidden items-center gap-[6px] md:flex"
            onClick={() => setLevels(levelsFor("bau"))}
            disabled={!changedCount}
          >
            <ResetIcon />
            Reset to BAU
          </button>
        </div>
      </header>

      <Sidebar
        isOpen={sidebarOpen}
        levels={levels}
        gdpCase={gdpCase}
        scenarioKey={scenarioKey}
        changedCount={changedCount}
        onLeverChange={(id, level) =>
          setLevels((current) => ({ ...current, [id]: level }))
        }
        onGdpChange={setGdpCase}
        onScenarioChange={(key) => setLevels(levelsFor(key))}
        onClose={() => setSidebarOpen(false)}
      />

      <main className={`main_content ${sidebarOpen ? "lg:pl-[360px]" : ""}`}>
        <div
          className="mb-[14px] flex items-center gap-[8px] rounded-[8px] border px-[12px] py-[8px] text-[13px] text-[#10284B]"
          style={{ background: style.bg, borderColor: style.border }}
          role="status"
        >
          <span
            className={`h-[8px] w-[8px] shrink-0 rounded-full ${
              status === "loading" ? "animate-pulse" : ""
            }`}
            style={{ background: style.dot }}
          />
          {statusText}
        </div>

        <div
          className={`mx-auto grid max-w-[1280px] grid-cols-1 gap-5 transition-opacity duration-200 ${
            status === "loading" ? "opacity-65" : ""
          }`}
        >
          {/* Chart 1 — Total Energy Demand (single-colour 3D column chart) */}
          <ChartCard
            title="Total Energy Demand"
            subtitle="Projected Energy Demand (Maharashtra)"
            unit="TWh / year"
            icon={{
              bg: "#E0F2FE",
              color: "#078BE5",
              node: <BarMiniIcon />
            }}
          >
            <Custom3DBar
              series={result.demandTotal}
              years={YEARS}
              name="Total Energy Demand"
              unit="TWh"
              yAxisLabel="Energy Demand (TWh)"
              height={370}
            />
          </ChartCard>

          {/* Chart 2 — Electricity Demand by Sector (3D stacked column chart) */}
          <ChartCard
            title="Electricity Demand by Sector"
            unit="TWh / year"
            accentColor="#84CC36"
          >
            <Custom3DStackedBar
              series={electricityBySector}
              years={YEARS}
              unit="TWh"
              yAxisLabel="Electricity Demand (TWh)"
              sectorOrder={ELECTRICITY_SECTOR_ORDER}
              height={370}
            />
          </ChartCard>

          {/* Chart 3 — Energy Demand by Sector (continuous 3D-style stacked area chart) */}
          <ChartCard
            title="Energy Demand by Sector"
            unit="TWh / year"
            accentColor="#0891B2"
            icon={{
              bg: "#16A34A",
              color: "#FFFFFF",
              node: <BoltMiniIcon />
            }}
          >
            <Custom3DStackedArea
              series={result.demand}
              years={YEARS}
              unit="TWh"
              yAxisLabel="Energy Demand (TWh)"
              sectorOrder={DEMAND_SECTOR_ORDER}
              height={370}
            />
          </ChartCard>

          {/* Chart 4 — Per Capita Emissions (smooth blue gradient line chart) */}
          <ChartCard
            title="Per Capita Emissions"
            unit="tCO₂e / person"
            accentColor="#0891B2"
            icon={{
              bg: "#16A34A",
              color: "#FFFFFF",
              node: <LeafMiniIcon />
            }}
          >
            <GradientLineChart
              series={result.emissionsPerPerson}
              years={YEARS}
              name="Per Capita Emissions"
              unit="tCO₂e / person"
              tooltipUnit="tCO₂e"
              yAxisLabel="Emissions (tCO₂e / person)"
              digits={2}
              height={360}
            />
          </ChartCard>
        </div>
      </main>
    </div>
  );
};

export default TestGraphPage;
