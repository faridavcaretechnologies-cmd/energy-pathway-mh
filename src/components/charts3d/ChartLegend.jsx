import { CHART_THEME } from "./chartTheme";

const ChartLegend = ({
  items = [],
  hiddenKeys = [],
  onToggle,
  hoveredKey = null,
  onHover,
  onLeave,
  variant = "square"
}) => {
  if (!items.length) return null;

  return (
    <div className="mt-2 flex justify-center px-2">
      <ul
        className="inline-flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 rounded-[10px] bg-white px-4 py-2 text-[12px] lg:gap-x-5 lg:text-[13px]"
        style={{
          border: `1px solid ${CHART_THEME.cardBorder}`,
          boxShadow: CHART_THEME.legendShadow,
          fontFamily: CHART_THEME.fontFamily
        }}
      >
        {items.map((entry) => {
          const key = entry.key ?? entry.name;
          const name = entry.name ?? entry.key;
          const color = entry.color || "#078BE5";
          const isHidden =
            hiddenKeys.includes(key) || (name && hiddenKeys.includes(name));
          const isHovered = hoveredKey === key || hoveredKey === name;
          const isOtherHovered = hoveredKey !== null && !isHovered;

          return (
            <li key={String(key)}>
              <button
                type="button"
                onClick={() => onToggle && onToggle(key, name)}
                onMouseEnter={() => onHover && onHover(key, name)}
                onMouseLeave={() => onLeave && onLeave()}
                className="flex cursor-pointer select-none items-center gap-2 rounded-[4px] outline-none transition-all duration-200 focus-visible:ring-2 focus-visible:ring-[#078BE5]"
                style={{
                  opacity: isHidden ? 0.38 : isOtherHovered ? 0.4 : 1,
                  transform: isHovered ? "translateY(-0.5px)" : "none"
                }}
                title={`Click to ${isHidden ? "show" : "hide"} ${name}`}
                aria-pressed={!isHidden}
              >
                {variant === "line" ? (
                  <span
                    className="relative flex h-3 w-7 items-center justify-center"
                    aria-hidden="true"
                  >
                    <span
                      className="h-[3px] w-full rounded-full"
                      style={{ backgroundColor: isHidden ? "#CBD5E1" : color }}
                    />
                    <span
                      className="absolute h-2.5 w-2.5 rounded-full bg-white"
                      style={{
                        border: `2.5px solid ${isHidden ? "#94A3B8" : color}`
                      }}
                    />
                  </span>
                ) : (
                  <span
                    className="inline-block h-3.5 w-3.5 shrink-0 rounded-[4px] transition-transform duration-200"
                    style={{
                      background: isHidden
                        ? "#CBD5E1"
                        : entry.topColor
                        ? `linear-gradient(180deg, ${entry.topColor} 0%, ${color} 100%)`
                        : color,
                      border: `1px solid ${
                        isHidden ? "#94A3B8" : entry.sideColor || color
                      }`,
                      boxShadow: isHovered
                        ? `0 2px 6px ${color}66`
                        : `0 1px 2px rgba(16, 40, 75, 0.12)`
                    }}
                    aria-hidden="true"
                  />
                )}
                <span
                  className="font-semibold"
                  style={{
                    color: isHidden ? "#94A3B8" : CHART_THEME.textPrimary,
                    textDecoration: isHidden ? "line-through" : "none",
                    textDecorationThickness: isHidden ? "1.5px" : "auto"
                  }}
                >
                  {name}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default ChartLegend;
