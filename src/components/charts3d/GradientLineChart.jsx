import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import ChartTooltip from "./ChartTooltip";
import ChartLegend from "./ChartLegend";
import { ChartCalloutPill } from "./ChartValueLabel";
import {
  AXIS_STYLE,
  CHART_THEME,
  EMISSIONS_LINE_THEME,
  GRID_STYLE
} from "./chartTheme";
import {
  computeTicks,
  sanitizeId,
  usePrefersReducedMotion
} from "./chartColorUtils";
import { YEARS } from "../../data/baseData";
import { formatNumber } from "../../utils/format";

const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

// Smoothly interpolates line values so curve, gradient fill, markers, and pills glide together
const useAnimatedLineRows = (targetRows, reducedMotion) => {
  const [displayRows, setDisplayRows] = useState(targetRows);
  const prevRef = useRef(targetRows);
  const rafRef = useRef(null);

  useEffect(() => {
    if (reducedMotion || !prevRef.current || prevRef.current.length !== targetRows.length) {
      prevRef.current = targetRows;
      setDisplayRows(targetRows);
      return;
    }
    const fromRows = prevRef.current;
    const duration = CHART_THEME.animationDuration;
    const startTime = performance.now();

    const tick = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = easeOutCubic(progress);
      const next = targetRows.map((targetRow, i) => {
        const fromVal = fromRows[i]?.value;
        const toVal = targetRow.value;
        if (toVal === null || !Number.isFinite(toVal)) {
          return { year: targetRow.year, value: null };
        }
        const a = fromVal !== null && Number.isFinite(fromVal) ? fromVal : toVal;
        return { year: targetRow.year, value: a + (toVal - a) * eased };
      });
      prevRef.current = next;
      setDisplayRows(next);
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        prevRef.current = targetRows;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [targetRows, reducedMotion]);

  return displayRows;
};

const GradientLineChart = ({
  series = [],
  years = YEARS,
  name = "Per Capita Emissions",
  unit = "tCO₂e / person",
  tooltipUnit = "tCO₂e",
  yAxisLabel = "Emissions (tCO₂e / person)",
  digits = 2,
  height = 360,
  glossy = false
}) => {
  const reactId = useId();
  const baseId = useMemo(() => `gradline_${sanitizeId(reactId)}`, [reactId]);
  const ids = useMemo(
    () => ({
      fill: `${baseId}_fill`,
      dotShadow: `${baseId}_dot`,
      pillShadow: `${baseId}_pill`
    }),
    [baseId]
  );

  const reducedMotion = usePrefersReducedMotion();
  const [hidden, setHidden] = useState(false);
  const [activeIndex, setActiveIndex] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [chartWidth, setChartWidth] = useState(640);

  const targetRows = useMemo(
    () =>
      years.map((year, i) => {
        const raw = series?.[i];
        const num = Number(raw);
        return {
          year,
          value: raw === null || raw === undefined || !Number.isFinite(num) ? null : num
        };
      }),
    [years, series]
  );

  const animatedRows = useAnimatedLineRows(targetRows, reducedMotion);

  const validValues = useMemo(
    () => targetRows.map((r) => r.value).filter((v) => v !== null && Number.isFinite(v)),
    [targetRows]
  );

  // Preserve auto-domain feel while guaranteeing yMin <= dataMin and generous headroom for pills
  const { yMin, yMax, ticks } = useMemo(() => {
    if (!validValues.length) {
      return { yMin: 0, yMax: 4, ticks: [0, 1, 2, 3, 4] };
    }
    const min = Math.min(...validValues);
    const max = Math.max(...validValues);
    if (min === max) {
      const pad = min === 0 ? 1 : Math.abs(min) * 0.25;
      const lo = min >= 0 ? Math.max(0, min - pad) : min - pad;
      const hi = max + pad;
      const t = computeTicks(lo, hi, 5);
      return { yMin: t[0], yMax: t[t.length - 1], ticks: t };
    }
    const span = max - min;
    const paddedMin = min >= 0 ? Math.max(0, min - span * 0.16) : min - span * 0.15;
    const paddedMax = max + span * 0.22;
    const t = computeTicks(paddedMin, paddedMax, 5);
    return {
      yMin: t[0],
      yMax: t[t.length - 1],
      ticks: t
    };
  }, [validValues]);

  const isCompact = chartWidth < 520;
  const focusedIndex = activeIndex !== null ? activeIndex : selectedIndex;

  const renderDot = (props) => {
    const { cx, cy, index, payload } = props;
    if (!Number.isFinite(cx) || !Number.isFinite(cy) || payload?.value === null) {
      return null;
    }
    const isFocused = focusedIndex === index;
    const r = isFocused ? 7 : isCompact ? 4.5 : 5.5;
    const labelText = formatNumber(payload.value, digits);

    return (
      <g
        key={`dot-${index}`}
        style={{ cursor: "pointer" }}
        onClick={() =>
          setSelectedIndex((prev) => (prev === index ? null : index))
        }
      >
        {isFocused && (
          <circle
            cx={cx}
            cy={cy}
            r={r + 5}
            fill="rgba(7, 139, 229, 0.16)"
          />
        )}

        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill={EMISSIONS_LINE_THEME.markerCenter}
          stroke={EMISSIONS_LINE_THEME.markerBorder}
          strokeWidth={isFocused ? 3.2 : 2.8}
          filter={`url(#${ids.dotShadow})`}
        />

        {(!isCompact || index % 2 === 0 || index === targetRows.length - 1 || isFocused) && (
          <ChartCalloutPill
            x={cx}
            y={cy - (isFocused ? 12 : 10)}
            valueText={labelText}
            active={isFocused}
            activeColor={EMISSIONS_LINE_THEME.line}
            filterId={ids.pillShadow}
            compact={isCompact}
            pointer={true}
          />
        )}
      </g>
    );
  };

  return (
    <div className="w-full">
      <div
        className="w-full"
        style={{ height: `${isCompact ? Math.min(height, 290) : height}px` }}
      >
        <ResponsiveContainer
          width="100%"
          height="100%"
          onResize={(w) => {
            if (w && Math.abs(w - chartWidth) > 4) setChartWidth(w);
          }}
        >
          <AreaChart
            data={animatedRows}
            margin={{
              top: 48,
              right: isCompact ? 22 : 34,
              left: isCompact ? 0 : 12,
              bottom: 6
            }}
            onMouseMove={(state) => {
              if (state && typeof state.activeTooltipIndex === "number") {
                setActiveIndex(state.activeTooltipIndex);
              }
            }}
            onMouseLeave={() => setActiveIndex(null)}
          >
            <defs>
              <linearGradient id={ids.fill} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#078BE5" stopOpacity={glossy ? 0.65 : 0.40} />
                <stop offset="68%" stopColor="#078BE5" stopOpacity={glossy ? 0.25 : 0.14} />
                <stop offset="100%" stopColor="#078BE5" stopOpacity={0.02} />
              </linearGradient>
              <filter id={ids.dotShadow} x="-50%" y="-50%" width="200%" height="200%">
                <feDropShadow
                  dx="0"
                  dy="2"
                  stdDeviation="2"
                  floodColor="#078BE5"
                  floodOpacity="0.28"
                />
              </filter>
              <filter id={ids.pillShadow} x="-25%" y="-35%" width="150%" height="185%">
                <feDropShadow
                  dx="0"
                  dy="2"
                  stdDeviation="2.5"
                  floodColor="#10284B"
                  floodOpacity="0.10"
                />
              </filter>
            </defs>

            <CartesianGrid {...GRID_STYLE} />
            <XAxis
              dataKey="year"
              tick={{ ...AXIS_STYLE.tick, fontSize: isCompact ? 11 : 12.5 }}
              tickLine={false}
              axisLine={AXIS_STYLE.axisLine}
              dy={6}
            />
            <YAxis
              domain={[yMin, yMax]}
              ticks={ticks}
              tick={{ ...AXIS_STYLE.yTick, fontSize: isCompact ? 10.5 : 12 }}
              tickLine={false}
              axisLine={AXIS_STYLE.axisLine}
              tickFormatter={(v) => formatNumber(v, 1)}
              width={isCompact ? 40 : 54}
              label={
                isCompact
                  ? undefined
                  : {
                      value: yAxisLabel,
                      angle: -90,
                      position: "insideLeft",
                      offset: -2,
                      style: {
                        textAnchor: "middle",
                        fill: CHART_THEME.textPrimary,
                        fontSize: 12,
                        fontWeight: 600,
                        fontFamily: CHART_THEME.fontFamily
                      }
                    }
              }
            />
            <Tooltip
              cursor={{
                stroke: "rgba(7, 139, 229, 0.25)",
                strokeWidth: 1.5,
                strokeDasharray: "4 4"
              }}
              content={
                <ChartTooltip
                  unit={tooltipUnit || unit}
                  digits={digits}
                  showTotal={false}
                  colorResolver={() => EMISSIONS_LINE_THEME.line}
                />
              }
            />
            <Area
              type="monotone"
              dataKey="value"
              name={name}
              baseValue={yMin}
              stroke={EMISSIONS_LINE_THEME.line}
              strokeWidth={glossy ? 5 : 3}
              strokeLinecap="round"
              fill={`url(#${ids.fill})`}
              hide={hidden}
              connectNulls
              isAnimationActive={false}
              dot={renderDot}
              activeDot={{
                r: 7,
                fill: EMISSIONS_LINE_THEME.markerCenter,
                stroke: EMISSIONS_LINE_THEME.markerBorder,
                strokeWidth: 3.2,
                filter: `url(#${ids.dotShadow})`
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <ChartLegend
        variant="line"
        items={[
          {
            key: name,
            name,
            color: EMISSIONS_LINE_THEME.line
          }
        ]}
        hiddenKeys={hidden ? [name] : []}
        onToggle={() => setHidden((prev) => !prev)}
      />
    </div>
  );
};

export default GradientLineChart;
