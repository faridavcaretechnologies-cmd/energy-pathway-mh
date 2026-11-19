import React from "react";

export const InteractiveLegend = ({ payload, hiddenKeys = [], onToggle, hoveredKey = null, onHover, onLeave }) => {
  if (!payload || !payload.length) return null;

  return (
    <ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 pt-2 text-[12px]">
      {payload.map((entry) => {
        const key = entry.dataKey ?? entry.value;
        const name = entry.value ?? entry.dataKey;
        const isHidden = hiddenKeys.includes(key) || (name && hiddenKeys.includes(name));
        const isHovered = hoveredKey === key || hoveredKey === name;
        const isOtherHovered = hoveredKey !== null && !isHovered;
        const color = entry.color || entry.fill || "#16A34A";

        return (
          <li
            key={key}
            onClick={() => onToggle && onToggle(key, name)}
            onMouseEnter={() => onHover && onHover(key, name)}
            onMouseLeave={() => onLeave && onLeave()}
            className="flex items-center gap-1.5 cursor-pointer select-none transition-all duration-200"
            style={{
              opacity: isHidden ? 0.4 : isOtherHovered ? 0.35 : 1,
              transform: isHovered ? "scale(1.05)" : "scale(1)"
            }}
            title={`Click to ${isHidden ? "show" : "hide"} ${name}`}
          >
            <span
              className="inline-block h-2.5 w-2.5 rounded-[2px] transition-all duration-200"
              style={{
                backgroundColor: isHidden ? "#CBD5E1" : color,
                border: isHidden ? "1px solid #94A3B8" : `1px solid ${color}`,
                boxShadow: isHovered ? `0 0 6px ${color}` : "none"
              }}
            />
            <span
              style={{
                textDecoration: isHidden ? "line-through" : "none",
                textDecorationThickness: isHidden ? "1.5px" : "auto",
                color: isHidden ? "#8C99A3" : isHovered ? "#0F172A" : "#374151",
                fontWeight: isHovered ? 700 : isHidden ? 400 : 500
              }}
            >
              {name}
            </span>
          </li>
        );
      })}
    </ul>
  );
};

export default InteractiveLegend;

