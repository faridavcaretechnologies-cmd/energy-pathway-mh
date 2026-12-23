import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const DEMAND_INFO = "Residential buildings, Industry, Transport, Agriculture, Cooking";
const SUPPLY_INFO = "Nuclear, Solar, Wind, Hydro, Waste, Agriculture, Coal, Oil, Natural gas.";

export default function ChartInfo({ title, subtitle, unit, text }) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ left: 12, top: 12 });
  const button = useRef(null);
  const tooltip = useRef(null);
  const id = useId();
  const name = String(title).toLowerCase();
  const content = text || (name.includes("demand") ? DEMAND_INFO
    : name.includes("primary energy supply") ? SUPPLY_INFO
    : name === "per capita emissions" || name === "emissions per person" ? "Greenhouse gas emissions per person"
    : subtitle || title);
  const description = `${String(content).replace(/[.\s]+$/, "")}.${unit ? ` Measured in ${unit}.` : ""}`;


  useLayoutEffect(() => {
    if (!open) return;
    const anchor = button.current.getBoundingClientRect();
    const box = tooltip.current.getBoundingClientRect();
    setPosition({
      left: Math.max(12, Math.min(anchor.left, window.innerWidth - box.width - 12)),
      top: anchor.bottom + box.height + 20 > window.innerHeight
        ? Math.max(12, anchor.top - box.height - 8) : anchor.bottom + 8
    });
  }, [open, description]);

  useEffect(() => {
    if (!open) return;
    const dismiss = event => {
      if (!button.current?.contains(event.target) && !tooltip.current?.contains(event.target)) setOpen(false);
    };
    const close = () => setOpen(false);
    const onKey = event => { if (event.key === "Escape") { close(); button.current?.focus(); } };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [open]);

  return (
    <>
      <button ref={button} type="button" onClick={() => setOpen(value => !value)}
        aria-label={`Information about ${title}`} aria-expanded={open} aria-describedby={open ? id : undefined}
        className="ml-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full align-middle text-slate-500 hover:bg-slate-100 hover:text-sky-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <circle cx="12" cy="12" r="9" /><path d="M12 11v6" /><circle cx="12" cy="7.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      </button>
      {open && createPortal(
        <div ref={tooltip} id={id} role="tooltip" style={{ position: "fixed", ...position, zIndex: 10000, width: "max-content", maxWidth: "calc(100vw - 24px)", padding: "10px 14px", border: "1px solid #E2E8F0", borderRadius: 8, background: "white", color: "#10284B", boxShadow: "0 5px 20px #10284B26", fontSize: 13, lineHeight: 1.5, fontWeight: 400 }}>
          {description}
        </div>, document.body
      )}
    </>
  );
}
