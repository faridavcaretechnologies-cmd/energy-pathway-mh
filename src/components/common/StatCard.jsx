import { useState } from "react";
import { YEARS } from "../../data/baseData";
import { formatNumber } from "../../utils/format";

const StatCard = ({
  label,
  value,
  series,
  digits = 0,
  unit,
  note,
  color = "#16A34A",
  years = YEARS,
  selectedYear: controlledYear,
  onYearChange: controlledOnYearChange,
  defaultYear = 2050,
  hideYearSelect = false
}) => {
  const [internalYear, setInternalYear] = useState(defaultYear);
  const isControlled = controlledYear !== undefined;
  const currentYear = isControlled ? controlledYear : internalYear;

  const handleYearChange = (year) => {
    if (!isControlled) {
      setInternalYear(year);
    }
    if (controlledOnYearChange) {
      controlledOnYearChange(year);
    }
  };

  let displayValue = value;
  if (series && Array.isArray(series)) {
    const idx = years.indexOf(Number(currentYear));
    const val = idx >= 0 ? series[idx] : series[series.length - 1];
    displayValue = formatNumber(val ?? 0, digits);
  } else if (typeof value === "number") {
    displayValue = formatNumber(value, digits);
  }

  const showDropdown = !hideYearSelect && Array.isArray(years) && years.length > 0;

  return (
    <div className="stat_card" style={{ borderLeftColor: color }}>
      <div className="flex items-center justify-between gap-2">
        <p className="stat_label truncate">{label}</p>
        {showDropdown && (
          <select
            value={currentYear}
            onChange={(e) => handleYearChange(Number(e.target.value))}
            className="shrink-0 rounded border border-[#E3E8EC] bg-[#F4F6F8] px-2 py-0.5 text-[11px] font-semibold text-[#0F1B24] cursor-pointer outline-none hover:border-[#CBD5E1] focus:border-[#16A34A] transition-colors lg:text-[12px]"
            aria-label={`Select year for ${label}`}
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        )}
      </div>
      <p className="stat_value">
        {displayValue}
        {unit && <span className="ml-[4px] text-[12px] font-medium text-[#6B7681] lg:text-[14px]">{unit}</span>}
      </p>
      {note && <p className="stat_note">{note}</p>}
    </div>
  );
};

export default StatCard;
