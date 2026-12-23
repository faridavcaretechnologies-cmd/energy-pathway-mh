import { useEffect, useMemo, useState } from "react";
import Sidebar from "../components/layout/Sidebar";
import { BoltIcon, MenuIcon, ResetIcon } from "../components/common/Icons";
import GlossyChartSet from "../components/charts3d/GlossyChartSet";
import { allLevers, levelsFor } from "../data/levers";
import { matchScenario } from "../data/model";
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
    <div className="test-dashboard min-h-screen bg-[#F4F6F8] lg:[&_.sidebar]:top-[112px]">
      <header className="app_header !gap-2 !px-2.5 sm:!gap-3 sm:!px-3.5 lg:!h-[112px] lg:!px-5">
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
          <div className="hidden min-w-0 sm:block lg:hidden xl:block">
            <p className="truncate text-[14px] font-bold leading-[1.2] text-[#222222] lg:text-[16px]">
              Maharashtra
            </p>
            <p className="truncate text-[11px] font-bold text-[#6B7681] lg:text-[12px]">
              State Energy Calculator
            </p>
          </div>
        </div>
        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2.5 lg:absolute lg:left-1/2 lg:ml-0 lg:-translate-x-1/2 lg:gap-3" aria-label="Dashboard partners">
          <img className="h-[38px] w-[30px] object-contain sm:h-11 sm:w-[38px] lg:h-[100px] lg:w-[92px]" src="/partners/mp_logo.png" alt="Government of Madhya Pradesh" width="362" height="393" />
          <img className="h-[38px] w-[30px] object-contain sm:h-11 sm:w-[38px] lg:h-[100px] lg:w-[92px]" src="/partners/mp_logo2.png" alt="Project partner" width="576" height="576" />
          <img className="h-[42px] w-[124px] object-contain sm:h-12 sm:w-[155px] lg:h-[104px] lg:w-[310px]" src="/partners/mp_logo3.jpeg" alt="Supported by the German Federal Government and International Climate Initiative (IKI)" width="1600" height="541" />
        </div>
        <div className="ml-auto hidden items-center gap-2 lg:flex">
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

      <main className={`main_content lg:!min-h-[calc(100vh-112px)] ${sidebarOpen ? "lg:pl-[360px]" : ""}`}>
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
          className={`grid w-full grid-cols-1 gap-5 transition-opacity duration-200 ${
            status === "loading" ? "opacity-65" : ""
          }`}
        >
          <GlossyChartSet result={result} electricityBySector={electricityBySector} />
        </div>
        <footer className="dashboard-footer">
          <p>This dashboard has been prepared by the Government of Madhya Pradesh and EPCO in technical collaboration with WRI India. Its development was supported by a grant from the International Climate Initiative (IKI) of the German Federal Government.</p>
        </footer>
      </main>
    </div>
  );
};

export default TestGraphPage;
