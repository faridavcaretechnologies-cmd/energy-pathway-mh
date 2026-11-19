const base = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };
export const MenuIcon = () => (
  <svg {...base}><path d="M4 6h16M4 12h16M4 18h16" /></svg>
);
export const BoltIcon = () => (
  <svg {...base}><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z" /></svg>
);
export const ChevronIcon = ({ open }) => (
  <svg {...base} width={16} height={16} className={`transition-transform duration-150 ${open ? "rotate-180" : ""}`}><path d="m6 9 6 6 6-6" /></svg>
);
export const ResetIcon = () => (
  <svg {...base} width={16} height={16}><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></svg>
);
export const DownloadIcon = () => (
  <svg {...base} width={16} height={16}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
);
const small = { ...base, width: 16, height: 16 };
export const SectorIcon = ({ name }) => {
  if (name === "bus") return <svg {...small}><rect x="4" y="3" width="16" height="15" rx="2" /><path d="M4 11h16M8 21v-3M16 21v-3" /></svg>;
  if (name === "factory") return <svg {...small}><path d="M3 21V10l6 4V10l6 4V5h6v16z" /></svg>;
  if (name === "sprout") return <svg {...small}><path d="M12 21v-9" /><path d="M12 12C12 7 8 5 4 5c0 4 3 7 8 7zM12 12c0-4 3-7 8-7 0 4-3 7-8 7z" /></svg>;
  return <svg {...small}><path d="M3 11 12 4l9 7" /><path d="M5 10v10h14V10" /></svg>;
};
