import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { DEMAND_SECTOR_ORDER } from "./chartTheme";
import { getSectorPalette } from "./chartColorUtils";
import { formatNumber } from "../../utils/format";
import { YEARS } from "../../data/baseData";

export default function DemandBreakdownDialog({ year, series, onClose }) {
  const dialog = useRef(null);
  const titleId = useId();
  const yearIndex = YEARS.indexOf(year);
  const keys = Object.keys(series || {});
  const ordered = [...keys.filter(key => !DEMAND_SECTOR_ORDER.includes(key)), ...DEMAND_SECTOR_ORDER.filter(key => keys.includes(key))];
  const rows = ordered.map(name => {
    const raw = Number(series[name]?.[yearIndex]);
    return { name, value: Number.isFinite(raw) ? raw : 0, color: getSectorPalette(name).front };
  });
  const total = rows.reduce((sum, row) => sum + row.value, 0);
  const canShowPie = total > 0 && rows.every(row => row.value >= 0);

  useEffect(() => {
    const element = dialog.current;
    const previousOverflow = document.body.style.overflow;
    element.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
      if (element.open) element.close();
    };
  }, []);

  return createPortal(
    <dialog ref={dialog} className="demand-breakdown-dialog" aria-labelledby={titleId} onClose={event => { if (!event.currentTarget.open) onClose(); }}
      onClick={event => {
        if (event.target !== dialog.current) return;
        const rect = dialog.current.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.current.close();
      }}>
      <header className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div>
          <p className="mb-1 text-xs font-semibold text-slate-500">Total Energy Demand · {year}</p>
          <h2 id={titleId} className="text-lg font-bold text-[#10284B]">Energy Demand by Sector</h2>
        </div>
        <button type="button" autoFocus onClick={() => dialog.current.close()} aria-label="Close sector breakdown"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6" /></svg>
        </button>
      </header>
      <div className="demand-breakdown-content">
        <div>
          {canShowPie ? <div style={{ width: "100%", height: 270 }} role="img" aria-label={`Energy demand by sector in ${year}. Exact values are listed in the table.`}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={rows.filter(row => row.value > 0)} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={108} startAngle={90} endAngle={-270} stroke="#fff" strokeWidth={2} isAnimationActive={false}>
                  {rows.filter(row => row.value > 0).map(row => <Cell key={row.name} fill={row.color} />)}
                </Pie>
                <Tooltip formatter={(value, name) => [`${formatNumber(value, 2)} TWh`, name]} />
              </PieChart>
            </ResponsiveContainer>
          </div> : <p className="flex min-h-[180px] items-center justify-center px-4 text-center text-sm text-slate-500">{total === 0 ? "No sector demand values are available for this year." : "This breakdown includes negative values; see the sector table."}</p>}
          <p className="text-center text-xs text-slate-500">Sector total · {year}</p>
          <p className="mt-1 text-center text-2xl font-bold text-[#10284B]">{formatNumber(total, 2)} <span className="text-sm font-medium">TWh</span></p>
        </div>
        <div className="min-w-0 self-center">
          <table className="w-full text-left text-xs text-[#10284B]">
            <caption className="sr-only">Sector values for {year}</caption>
            <thead><tr className="border-b border-slate-200 text-slate-500"><th className="py-3 font-medium">Sector</th><th className="px-2 text-right font-medium">TWh</th><th className="text-right font-medium">Share</th></tr></thead>
            <tbody>{rows.map(row => <tr key={row.name} className="border-b border-slate-100">
              <th scope="row" className="py-3 font-medium"><span className="mr-2 inline-block h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: row.color }} />{row.name}</th>
              <td className="whitespace-nowrap px-2 text-right tabular-nums">{formatNumber(row.value, 2)}</td>
              <td className="text-right tabular-nums">{canShowPie ? `${formatNumber(row.value / total * 100, 1)}%` : "—"}</td>
            </tr>)}</tbody>
          </table>
        </div>
      </div>
    </dialog>, document.body
  );
}
