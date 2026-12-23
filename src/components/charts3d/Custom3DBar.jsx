import InlineSectorPie from "./InlineSectorPie";
import GlossyPrism from "./GlossyPrism";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import ChartTooltip from "./ChartTooltip";
import ChartLegend from "./ChartLegend";
import { ChartBareValueLabel } from "./ChartValueLabel";
import {
  AXIS_STYLE,
  CHART_THEME,
  GRID_STYLE,
  TOTAL_DEMAND_THEME
} from "./chartTheme";
import {
  buildRoundedRectPath,
  buildSideFacePath,
  buildTopFacePath,
  computeNiceUpperBound,
  formatCompactTick,
  getBarExtrusion,
  sanitizeId,
  usePrefersReducedMotion
} from "./chartColorUtils";
import { YEARS } from "../../data/baseData";
import { formatNumber } from "../../utils/format";

const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

// Smooth RAF tween keeps 3D bar faces and labels synchronized with zero flicker on scenario switches
const useAnimatedBarRows = (targetRows, reducedMotion) => {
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
        const fromVal = Number(fromRows[i]?.total ?? 0);
        const toVal = Number(targetRow.total ?? 0);
        return { year: targetRow.year, total: fromVal + (toVal - fromVal) * eased };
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

// Animate slot weights so every bar, pie and year label moves together.
const useExpansionWeights = (count, selected, reducedMotion) => {
  const [weights, setWeights] = useState(() => Array(count).fill(1));
  const current = useRef(weights);
  useEffect(() => {
    const from = current.current;
    const target = Array.from({ length: count }, (_, i) => i === selected ? 3.8 : 1);
    let frame;
    const start = performance.now();
    const tick = now => {
      const t = reducedMotion ? 1 : Math.min(1, (now - start) / 650);
      const ease = t * t * (3 - 2 * t);
      const next = target.map((value, i) => (from[i] || 1) + (value - (from[i] || 1)) * ease);
      current.current = next;
      setWeights(next);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [count, selected, reducedMotion]);
  return weights;
};

const Bar3DShape = ({
  x,
  y,
  width,
  height,
  payload,
  index,
  isHovered,
  isAnyHovered,
  ids,
  chartWidth,
  glossy,
  onEnter,
  onLeave,
  onSelect
}) => {
  const rawVal = Number(payload?.total ?? 0);
  if (
    !Number.isFinite(rawVal) ||
    Math.abs(rawVal) < 0.01 ||
    !Number.isFinite(x) ||
    !Number.isFinite(y) ||
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width <= 0 ||
    Math.abs(height) < 0.5
  ) {
    return null;
  }

  const isNegative = rawVal < 0 || height < 0;
  const barH = Math.abs(height);
  const topY = isNegative ? y + height : y;
  const bottomY = topY + barH;
  const { dx, dy } = getBarExtrusion(width, chartWidth);
  const frontX = x - dx * 0.25;
  const radius = Math.min(glossy ? 9 : 4.5, width * 0.12, barH * 0.25);

  const frontPath = buildRoundedRectPath(frontX, topY, width, barH, radius);
  const topPath = buildTopFacePath(frontX, topY, width, dx, dy, Math.min(3.5, radius));
  const sidePath = buildSideFacePath(frontX, topY, width, barH, dx, dy, {
    roundTop: true,
    roundBottom: true,
    radius: Math.min(3, radius)
  });

  const shadowPath = isNegative
    ? null
    : [
        `M ${frontX + 2} ${bottomY + 1}`,
        `L ${frontX + width + dx + 5} ${bottomY - dy * 0.18 + 2}`,
        `L ${frontX + width + dx + 2} ${bottomY + 6}`,
        `L ${frontX + 4} ${bottomY + 6}`,
        "Z"
      ].join(" ");

  const labelX = frontX + width / 2 + dx * 0.25;
  const labelY = isNegative ? bottomY + 18 : topY - dy - 9;
  const opacity = isAnyHovered && !isHovered ? 0.72 : 1;

  return (
    <g
      onMouseEnter={() => onEnter(index)}
      onMouseLeave={onLeave}
      role="button"
      tabIndex={0}
      aria-label={`${payload.year}: ${formatNumber(rawVal, 0)} TWh. View sector breakdown.`}
      onClick={(event) => { event.currentTarget.focus(); onSelect(index); }}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect(index);
        }
      }}
      style={{
        cursor: "pointer",
        opacity,
        transition: "opacity 220ms ease, filter 220ms ease",
        filter: isHovered ? "brightness(1.06)" : "none"
      }}
    >
      {shadowPath && (
        <path
          d={shadowPath}
          fill={isHovered ? TOTAL_DEMAND_THEME.shadowStrong : TOTAL_DEMAND_THEME.shadow}
          filter={`url(#${ids.shadow})`}
        />
      )}

      {glossy ? <GlossyPrism x={frontX} y={topY} width={width} height={barH} dx={dx * 1.45} dy={dy * 1.5} palette={TOTAL_DEMAND_THEME} /> : <>
      <path
        d={sidePath}
        fill={`url(#${ids.side})`}
        stroke={TOTAL_DEMAND_THEME.side}
        strokeWidth={0.5}
        strokeLinejoin="round"
      />

      {!isNegative && (
        <path
          d={topPath}
          fill={`url(#${ids.top})`}
          stroke={TOTAL_DEMAND_THEME.highlight}
          strokeWidth={0.6}
          strokeOpacity={0.72}
          strokeLinejoin="round"
        />
      )}

      <path
        d={frontPath}
        fill={`url(#${ids.front})`}
        stroke={TOTAL_DEMAND_THEME.highlight}
        strokeWidth={isHovered ? 1.1 : 0.6}
        strokeOpacity={isHovered ? 0.9 : 0.45}
      />

      {/* Crisp bevel edge highlights */}
      <line
        x1={frontX + radius}
        y1={topY + 0.65}
        x2={frontX + width - radius}
        y2={topY + 0.65}
        stroke={TOTAL_DEMAND_THEME.highlight}
        strokeWidth={1.1}
        strokeLinecap="round"
        opacity={0.78}
        style={{ pointerEvents: "none" }}
      />
      <line
        x1={frontX + width - 0.55}
        y1={topY + radius}
        x2={frontX + width - 0.55}
        y2={bottomY - radius}
        stroke={TOTAL_DEMAND_THEME.highlight}
        strokeWidth={0.85}
        strokeLinecap="round"
        opacity={0.52}
        style={{ pointerEvents: "none" }}
      />

      </>}

      <ChartBareValueLabel
        x={labelX}
        y={labelY}
        valueText={formatNumber(Math.round(rawVal), 0)}
        active={isHovered}
        compact={chartWidth < 460}
      />
    </g>
  );
};

const Custom3DBar = ({
  series = [],
  years = YEARS,
  name = "Total Energy Demand",
  unit = "TWh",
  yAxisLabel = "Energy Demand (TWh)",
  height = 370,
  glossy = false,
  onBarSelect,
  sectorSeries
}) => {
  const reactId = useId();
  const baseId = useMemo(() => `bar3d_${sanitizeId(reactId)}`, [reactId]);
  const ids = useMemo(
    () => ({
      front: `${baseId}_front`,
      top: `${baseId}_top`,
      side: `${baseId}_side`,
      shadow: `${baseId}_shadow`
    }),
    [baseId]
  );

  const reducedMotion = usePrefersReducedMotion();
  const [hidden, setHidden] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [sectorDetail, setSectorDetail] = useState("");
  const [chartWidth, setChartWidth] = useState(900);

  const weights = useExpansionWeights(years.length, sectorSeries ? selectedIndex : null, reducedMotion);
  const plotLeft = chartWidth < 520 ? 42 : 70;
  const plotWidth = Math.max(1, chartWidth - plotLeft - (chartWidth < 520 ? 18 : 30));
  const weightTotal = weights.reduce((sum, value) => sum + value, 0);
  const slots = weights.map((weight, i) => ({
    width: plotWidth * weight / weightTotal,
    center: plotLeft + plotWidth * (weights.slice(0, i).reduce((sum, value) => sum + value, 0) + weight / 2) / weightTotal,
    progress: Math.max(0, Math.min(1, (weight - 1) / 2.8))
  }));
  const expanding = weights.some(weight => weight > 1.001);

  const targetRows = useMemo(
    () =>
      years.map((year, i) => {
        const num = Number(series?.[i]);
        return {
          year,
          total: Number.isFinite(num) ? Math.round(num) : 0
        };
      }),
    [years, series]
  );

  const animatedRows = useAnimatedBarRows(targetRows, reducedMotion);

  const maxVal = useMemo(
    () => Math.max(0, ...targetRows.map((r) => Math.max(0, r.total))),
    [targetRows]
  );
  const minVal = useMemo(
    () => Math.min(0, ...targetRows.map((r) => Math.min(0, r.total))),
    [targetRows]
  );
  const yUpper = useMemo(() => computeNiceUpperBound(maxVal, 1.24), [maxVal]);
  const hasData = targetRows.some((r) => r.total !== 0);
  const isCompact = chartWidth < 520;
  const maxBarSize = glossy
    ? (isCompact ? 40 : chartWidth < 800 ? 72 : 106)
    : (isCompact ? 34 : chartWidth < 800 ? 52 : 76);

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
          <BarChart
            data={animatedRows}
            margin={{
              top: 38,
              right: isCompact ? 18 : 30,
              left: isCompact ? 0 : 12,
              bottom: 6
            }}
            barCategoryGap={isCompact ? "24%" : "24%"}
          >
            <defs>
              <linearGradient id={ids.front} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={TOTAL_DEMAND_THEME.frontTop} />
                <stop offset="18%" stopColor={TOTAL_DEMAND_THEME.front} />
                <stop offset="100%" stopColor={TOTAL_DEMAND_THEME.frontBottom} />
              </linearGradient>
              <linearGradient id={ids.top} x1="0" y1="1" x2="1" y2="0">
                <stop offset="0%" stopColor={TOTAL_DEMAND_THEME.topLight} />
                <stop offset="55%" stopColor={TOTAL_DEMAND_THEME.top} />
                <stop offset="100%" stopColor={TOTAL_DEMAND_THEME.topDark} />
              </linearGradient>
              <linearGradient id={ids.side} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={TOTAL_DEMAND_THEME.sideTop} />
                <stop offset="50%" stopColor={TOTAL_DEMAND_THEME.side} />
                <stop offset="100%" stopColor={TOTAL_DEMAND_THEME.sideBottom} />
              </linearGradient>
              <filter id={ids.shadow} x="-30%" y="-60%" width="180%" height="260%">
                <feGaussianBlur stdDeviation="3.4" />
              </filter>
            </defs>

            <CartesianGrid {...GRID_STYLE} />
            <XAxis
              dataKey="year"
              tick={sectorSeries ? ({ y, payload }) => {
                const i = years.indexOf(Number(payload.value));
                return <text x={slots[i]?.center} y={y + 16} textAnchor="middle" fill="#10284B" fontSize={isCompact ? 10 : 12.5}>{payload.value}</text>;
              } : { ...AXIS_STYLE.tick, fontSize: isCompact ? 11 : 12.5 }}
              tickLine={false}
              axisLine={AXIS_STYLE.axisLine}
              dy={6}
            />
            <YAxis
              domain={[minVal < 0 ? minVal * 1.15 : 0, hasData ? yUpper : 100]}
              tick={{ ...AXIS_STYLE.yTick, fontSize: isCompact ? 10.5 : 12 }}
              tickLine={false}
              axisLine={AXIS_STYLE.axisLine}
              tickFormatter={formatCompactTick}
              width={isCompact ? 42 : 58}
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
            {!expanding && <Tooltip
              cursor={{ fill: "rgba(7, 139, 229, 0.05)" }}
              content={
                <ChartTooltip
                  unit={unit}
                  digits={0}
                  showTotal={false}
                  colorResolver={() => TOTAL_DEMAND_THEME.front}
                />
              }
            />
            }
            <Bar
              dataKey="total"
              name={name}
              hide={hidden}
              maxBarSize={maxBarSize}
              fill={TOTAL_DEMAND_THEME.front}
              isAnimationActive={false}
              shape={(shapeProps) => {
                const slot = slots[shapeProps.index];
                const baseSlot = plotWidth / years.length;
                const barWidth = shapeProps.width * Math.min(1, slot.width / baseSlot);
                const barProps = sectorSeries ? { ...shapeProps, x: slot.center - barWidth / 2, width: barWidth } : shapeProps;
                return <g>
                  <g opacity={1 - slot.progress} style={{ pointerEvents: slot.progress > 0.5 ? "none" : "auto" }}>
                    <Bar3DShape {...barProps} isHovered={hoveredIndex === shapeProps.index} isAnyHovered={hoveredIndex !== null}
                      ids={ids} glossy={glossy} chartWidth={chartWidth} onEnter={setHoveredIndex} onLeave={() => setHoveredIndex(null)}
                      onSelect={idx => {
                        setSelectedIndex(idx);
                        setSectorDetail(`${years[idx]} sector breakdown. Hover or tap a pie slice for its value.`);
                        onBarSelect?.(years[idx]);
                      }} />
                  </g>
                  {sectorSeries && slot.progress > 0.001 && <g opacity={slot.progress}>
                    <InlineSectorPie {...shapeProps} x={slot.center - Math.min(270, slot.width * 0.74) / 2} width={Math.min(270, slot.width * 0.74)}
                      series={sectorSeries} index={shapeProps.index} year={years[shapeProps.index]} onDetail={setSectorDetail} />
                  </g>}
                </g>;
              }}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {sectorSeries && selectedIndex !== null && <div className="flex flex-wrap items-center justify-center gap-3 px-3 py-2 text-xs text-[#10284B]">
        <p role="status">{sectorDetail}</p>
        <button type="button" className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-semibold hover:bg-slate-50" onClick={() => { setSelectedIndex(null); setSectorDetail(""); }}>Back to bars</button>
      </div>}
      <ChartLegend
        items={[
          {
            key: name,
            name,
            color: TOTAL_DEMAND_THEME.front,
            topColor: TOTAL_DEMAND_THEME.top,
            sideColor: TOTAL_DEMAND_THEME.side
          }
        ]}
        hiddenKeys={hidden ? [name] : []}
        onToggle={() => setHidden((prev) => !prev)}
      />
    </div>
  );
};

export default Custom3DBar;
