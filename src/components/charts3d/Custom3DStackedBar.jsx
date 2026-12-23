import GlossyPrism from "./GlossyPrism";
import { Fragment, useEffect, useId, useMemo, useRef, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Customized,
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
  ELECTRICITY_SECTOR_ORDER,
  GRID_STYLE
} from "./chartTheme";
import {
  buildSegmentFrontPath,
  buildSideFacePath,
  buildTopFacePath,
  computeNiceUpperBound,
  formatCompactTick,
  getBarExtrusion,
  getSectorPalette,
  sanitizeId,
  usePrefersReducedMotion
} from "./chartColorUtils";
import { YEARS } from "../../data/baseData";
import { formatNumber } from "../../utils/format";

const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

// Smoothly interpolates stacked row values so all 3D faces glide together cleanly
const useAnimatedRows = (targetRows, keys, reducedMotion) => {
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
        const fromRow = fromRows[i] || targetRow;
        const blended = { year: targetRow.year };
        keys.forEach((k) => {
          const a = Number(fromRow[k] ?? 0);
          const b = Number(targetRow[k] ?? 0);
          blended[k] = a + (b - a) * eased;
        });
        return blended;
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
  }, [targetRows, keys, reducedMotion]);

  return displayRows;
};

const Stacked3DBarsLayer = ({
  xAxisMap,
  yAxisMap,
  offset,
  rows,
  visibleKeys,
  allKeys,
  ids,
  unit,
  hoveredKey,
  onHover,
  onLeave,
  chartWidth,
  glossy
}) => {
  if (!xAxisMap || !yAxisMap || !offset) return null;
  const xAxis = Object.values(xAxisMap)[0];
  const yAxis = Object.values(yAxisMap)[0];
  if (!xAxis?.scale || !yAxis?.scale) return null;

  const xScale = xAxis.scale;
  const yScale = yAxis.scale;
  const bandwidth = typeof xScale.bandwidth === "function" ? xScale.bandwidth() : 50;
  const barWidth = Math.min(
    glossy ? (chartWidth < 460 ? 36 : chartWidth < 760 ? 64 : 94) : (chartWidth < 460 ? 30 : chartWidth < 760 ? 44 : 58),
    Math.max(16, bandwidth * 0.62)
  );
  const { dx, dy } = getBarExtrusion(barWidth, chartWidth);
  const baseY = yScale(0);
  const isCompact = chartWidth < 520;
  const hidePills = rows.length > 0 && offset.width / rows.length < 48;

  return (
    <g>
      {rows.map((row, rowIdx) => {
        const rawX = xScale(row.year);
        if (!Number.isFinite(rawX)) return null;
        const centerX = rawX + bandwidth / 2;
        const frontX = centerX - barWidth / 2 - dx * 0.25;

        // Collect strictly positive visible segments so we know bottom/top cleanly with zero fake min heights
        let cumulative = 0;
        const segments = [];
        visibleKeys.forEach((key) => {
          const val = Math.max(0, Number(row[key] ?? 0));
          if (val <= 0) return;
          const start = cumulative;
          cumulative += val;
          segments.push({ key, val, start, end: cumulative });
        });

        if (!segments.length) return null;

        const stackTopVal = cumulative;
        const stackTopY = yScale(stackTopVal);
        const cornerR = Math.min(glossy ? 6 : 3.5, barWidth * 0.1);

        // Unified soft ground shadow under the stacked column
        const shadowPath = [
          `M ${frontX + 2} ${baseY + 1}`,
          `L ${frontX + barWidth + dx + 5} ${baseY - dy * 0.2 + 2}`,
          `L ${frontX + barWidth + dx + 2} ${baseY + 5}`,
          `L ${frontX + 3} ${baseY + 5}`,
          "Z"
        ].join(" ");

        return (
          <g key={`stack-col-${row.year}-${rowIdx}`}>
            {/* Ground shadow */}
            <path
              d={shadowPath}
              fill="rgba(16, 40, 75, 0.13)"
              filter={`url(#${ids.shadow})`}
              style={{ pointerEvents: "none" }}
            />

            {/* Stacked segments rendered bottom-to-top, watertight with zero gaps */}
            {segments.map((seg, segIdx) => {
              const isBottom = segIdx === 0;
              const isTop = segIdx === segments.length - 1;
              const yBottom = yScale(seg.start);
              const yTop = yScale(seg.end);
              const segH = yBottom - yTop;
              if (!Number.isFinite(segH) || segH <= 0.05) return null;

              const pal = getSectorPalette(seg.key);
              const keyIdx = allKeys.indexOf(seg.key);
              const isHovered = hoveredKey === seg.key;
              const isOtherHovered = hoveredKey !== null && !isHovered;

              const frontPath = buildSegmentFrontPath(frontX, yTop, barWidth, segH, {
                roundTop: (glossy || isTop) && segH >= 4,
                roundBottom: (glossy || isBottom) && segH >= 4,
                radius: cornerR
              });
              const sidePath = buildSideFacePath(frontX, yTop, barWidth, segH, dx, dy, {
                roundTop: isTop && segH >= 4,
                roundBottom: isBottom && segH >= 4,
                radius: Math.min(2.5, cornerR)
              });
              const topPath = isTop
                ? buildTopFacePath(frontX, yTop, barWidth, dx, dy, Math.min(3, cornerR))
                : null;

              return (
                <g
                  key={`seg-${row.year}-${seg.key}`}
                  onMouseEnter={() => onHover(seg.key)}
                  onMouseLeave={onLeave}
                  style={{
                    cursor: "pointer",
                    opacity: isOtherHovered ? 0.34 : 1,
                    filter: isHovered ? "brightness(1.06)" : "none",
                    transition: "opacity 200ms ease, filter 200ms ease"
                  }}
                >
                  {glossy ? <GlossyPrism x={frontX} y={yTop} width={barWidth} height={segH} dx={dx * 1.45} dy={dy * 1.5} palette={pal} groundShadow={isBottom} /> : <>
                  {/* Right-side face */}
                  <path
                    d={sidePath}
                    fill={`url(#${ids.side[keyIdx]})`}
                    stroke={pal.side}
                    strokeWidth={0.4}
                    strokeLinejoin="round"
                  />

                  {/* Top face ONLY on uppermost visible segment */}
                  {isTop && topPath && (
                    <path
                      d={topPath}
                      fill={`url(#${ids.top[keyIdx]})`}
                      stroke={pal.highlight}
                      strokeWidth={0.6}
                      strokeOpacity={0.8}
                      strokeLinejoin="round"
                    />
                  )}

                  {/* Front face */}
                  <path
                    d={frontPath}
                    fill={`url(#${ids.front[keyIdx]})`}
                    stroke={isHovered ? "#FFFFFF" : pal.front}
                    strokeWidth={isHovered ? 0.9 : 0.35}
                  />

                  {/* Subtle bevel highlight along upper edge of every segment */}
                  <line
                    x1={frontX + (isTop ? 2.5 : 0.6)}
                    y1={yTop + 0.6}
                    x2={frontX + barWidth - (isTop ? 2.5 : 0.6)}
                    y2={yTop + 0.6}
                    stroke={pal.highlight}
                    strokeWidth={segH > 6 ? 1.1 : 0.65}
                    strokeOpacity={0.8}
                    strokeLinecap="round"
                    style={{ pointerEvents: "none" }}
                  />

                  {/* Subtle right vertical crease highlight */}
                  {segH > 4 && (
                    <line
                      x1={frontX + barWidth - 0.5}
                      y1={yTop + (isTop ? 2 : 0.5)}
                      x2={frontX + barWidth - 0.5}
                      y2={yBottom - (isBottom ? 2 : 0.5)}
                      stroke={pal.highlight}
                      strokeWidth={0.75}
                      strokeOpacity={0.48}
                      style={{ pointerEvents: "none" }}
                    />
                  )}

                  {/* Crisp inter-segment bevel divider on the side face */}
                  {!isTop && (
                    <line
                      x1={frontX + barWidth}
                      y1={yTop}
                      x2={frontX + barWidth + dx}
                      y2={yTop - dy}
                      stroke="rgba(255,255,255,0.28)"
                      strokeWidth={0.6}
                      style={{ pointerEvents: "none" }}
                    />
                  )}
                  </>}
                </g>
              );
            })}

            {/* Callout pill displaying exact total above each stack */}
            {!hidePills && (
              <ChartCalloutPill
                x={frontX + barWidth / 2 + dx * 0.28}
                y={stackTopY - dy - 4}
                valueText={formatNumber(Math.round(stackTopVal), 0)}
                unitText={isCompact ? "" : unit}
                filterId={ids.pillShadow}
                compact={isCompact}
                pointer={true}
              />
            )}
          </g>
        );
      })}
    </g>
  );
};

const Custom3DStackedBar = ({
  series = {},
  years = YEARS,
  unit = "TWh",
  yAxisLabel = "Electricity Demand (TWh)",
  sectorOrder = ELECTRICITY_SECTOR_ORDER,
  height = 350,
  glossy = false
}) => {
  const reactId = useId();
  const baseId = useMemo(() => `stackbar3d_${sanitizeId(reactId)}`, [reactId]);

  const orderedKeys = useMemo(() => {
    const rawKeys = Object.keys(series || {});
    const known = sectorOrder.filter((k) => rawKeys.includes(k));
    const extra = rawKeys.filter((k) => !sectorOrder.includes(k));
    return [...extra, ...known];
  }, [series, sectorOrder]);

  const ids = useMemo(
    () => ({
      shadow: `${baseId}_shadow`,
      pillShadow: `${baseId}_pill`,
      front: orderedKeys.map((_, idx) => `${baseId}_f_${idx}`),
      top: orderedKeys.map((_, idx) => `${baseId}_t_${idx}`),
      side: orderedKeys.map((_, idx) => `${baseId}_s_${idx}`)
    }),
    [baseId, orderedKeys]
  );

  const reducedMotion = usePrefersReducedMotion();
  const [hiddenKeys, setHiddenKeys] = useState([]);
  const [hoveredKey, setHoveredKey] = useState(null);
  const [chartWidth, setChartWidth] = useState(640);

  const visibleKeys = useMemo(
    () => orderedKeys.filter((k) => !hiddenKeys.includes(k)),
    [orderedKeys, hiddenKeys]
  );

  const targetRows = useMemo(
    () =>
      years.map((year, i) => {
        const row = { year };
        orderedKeys.forEach((key) => {
          const val = Number(series?.[key]?.[i]);
          row[key] = Number.isFinite(val) ? Math.max(0, val) : 0;
        });
        return row;
      }),
    [years, series, orderedKeys]
  );

  const animatedRows = useAnimatedRows(targetRows, orderedKeys, reducedMotion);

  const maxTotal = useMemo(
    () =>
      Math.max(
        0,
        ...targetRows.map((row) =>
          visibleKeys.reduce((acc, k) => acc + Math.max(0, Number(row[k] ?? 0)), 0)
        )
      ),
    [targetRows, visibleKeys]
  );

  const yUpper = useMemo(() => computeNiceUpperBound(maxTotal, 1.28), [maxTotal]);
  const isCompact = chartWidth < 520;

  const toggleKey = (key, name) => {
    setHiddenKeys((prev) => {
      const exists = prev.includes(key) || (name && prev.includes(name));
      if (exists) {
        return prev.filter((k) => k !== key && k !== name);
      }
      return [...prev, key];
    });
  };

  const legendItems = useMemo(
    () =>
      orderedKeys.map((key) => {
        const pal = getSectorPalette(key);
        return {
          key,
          name: key,
          color: pal.front,
          topColor: pal.top,
          sideColor: pal.side
        };
      }),
    [orderedKeys]
  );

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
            data={targetRows}
            margin={{
              top: 46,
              right: isCompact ? 18 : 28,
              left: isCompact ? 0 : 12,
              bottom: 6
            }}
            barCategoryGap={isCompact ? "20%" : "22%"}
          >
            <defs>
              {orderedKeys.map((key, idx) => {
                const pal = getSectorPalette(key);
                return (
                  <Fragment key={key}>
                    <linearGradient id={ids.front[idx]} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={pal.frontTop} />
                      <stop offset="22%" stopColor={pal.front} />
                      <stop offset="100%" stopColor={pal.frontBottom} />
                    </linearGradient>
                    <linearGradient id={ids.top[idx]} x1="0" y1="1" x2="1" y2="0">
                      <stop offset="0%" stopColor={pal.topLight} />
                      <stop offset="55%" stopColor={pal.top} />
                      <stop offset="100%" stopColor={pal.top} />
                    </linearGradient>
                    <linearGradient id={ids.side[idx]} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={pal.sideTop} />
                      <stop offset="50%" stopColor={pal.side} />
                      <stop offset="100%" stopColor={pal.sideBottom} />
                    </linearGradient>
                  </Fragment>
                );
              })}
              <filter id={ids.shadow} x="-30%" y="-60%" width="180%" height="260%">
                <feGaussianBlur stdDeviation="3" />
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
              domain={[0, maxTotal > 0 ? yUpper : 100]}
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

            <Tooltip
              cursor={{ fill: "rgba(16, 40, 75, 0.035)" }}
              content={
                <ChartTooltip
                  unit={unit}
                  digits={1}
                  hoveredKey={hoveredKey}
                  orderedKeys={orderedKeys}
                  colorResolver={(k) => getSectorPalette(k).front}
                />
              }
            />

            {/* Transparent Recharts helper bars preserve exact scales, tooltip payloads, and legend state */}
            {orderedKeys.map((key) => (
              <Bar
                key={key}
                dataKey={key}
                name={key}
                stackId="stack"
                fill="transparent"
                stroke="none"
                hide={hiddenKeys.includes(key)}
                isAnimationActive={false}
                legendType="none"
              />
            ))}

            {/* Custom 2.5D stacked column renderer drawn in watertight back-to-front order */}
            <Customized
              component={
                <Stacked3DBarsLayer
                  rows={animatedRows}
                  visibleKeys={visibleKeys}
                  allKeys={orderedKeys}
                  ids={ids}
                  unit={unit}
                  hoveredKey={hoveredKey}
                  onHover={setHoveredKey}
                  onLeave={() => setHoveredKey(null)}
                  chartWidth={chartWidth}
                  glossy={glossy}
                />
              }
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <ChartLegend
        items={legendItems}
        hiddenKeys={hiddenKeys}
        onToggle={toggleKey}
        hoveredKey={hoveredKey}
        onHover={setHoveredKey}
        onLeave={() => setHoveredKey(null)}
      />
    </div>
  );
};

export default Custom3DStackedBar;
