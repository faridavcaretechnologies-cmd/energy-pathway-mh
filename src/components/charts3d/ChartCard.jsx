import { CHART_THEME } from "./chartTheme";
import ChartInfo from "../common/ChartInfo";

const ChartCard = ({
  title,
  subtitle,
  unit,
  info,
  accentColor,
  icon,
  wide = false,
  className = "",
  children
}) => (
  <section
    className={`min-w-0 bg-white transition-shadow duration-200 hover:shadow-[0_6px_22px_rgba(16,40,75,0.08)] ${
      wide ? "lg:col-span-2" : ""
    } ${className}`}
    style={{
      backgroundColor: CHART_THEME.background,
      border: `1px solid ${CHART_THEME.cardBorder}`,
      borderRadius: `${CHART_THEME.cardRadius}px`,
      boxShadow: "0 2px 10px rgba(16, 40, 75, 0.04)",
      fontFamily: CHART_THEME.fontFamily
    }}
  >
    <div className="chart-card-header flex items-start justify-between gap-3 px-4 pt-4 lg:px-6 lg:pt-5">
      <div className="flex min-w-0 items-center gap-2.5">
        {icon && (
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px]"
            style={{
              backgroundColor: icon.bg || "#E0F2FE",
              color: icon.color || "#078BE5"
            }}
          >
            {icon.node}
          </div>
        )}
        {accentColor && (
          <span
            className="h-6 w-1 shrink-0 rounded-full"
            style={{ backgroundColor: accentColor }}
            aria-hidden="true"
          />
        )}
        <div className="min-w-0">
          <h2
            className="flex items-center gap-1 text-[15px] font-bold leading-[1.25] tracking-[-0.01em] lg:text-[18px]"
            style={{ color: CHART_THEME.textPrimary }}
          >
            <span>{title}</span>
            <ChartInfo title={title} subtitle={subtitle} unit={unit} text={info} />
          </h2>
          {subtitle && (
            <p
              className="mt-0.5 text-[12px] font-medium leading-[1.35] lg:text-[13px]"
              style={{ color: CHART_THEME.textSecondary }}
            >
              {subtitle}
            </p>
          )}
        </div>
      </div>
      {unit && (
        <span
          className="shrink-0 rounded-[7px] px-2.5 py-1 text-[11px] font-semibold lg:text-[12px]"
          style={{
            backgroundColor: "#F1F5F9",
            color: CHART_THEME.textPrimary
          }}
        >
          {unit}
        </span>
      )}
    </div>
    <div className="px-2 pb-4 pt-3 lg:px-5 lg:pb-5">{children}</div>
  </section>
);

export default ChartCard;
