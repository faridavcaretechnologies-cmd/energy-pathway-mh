import { Fragment, useEffect, useId, useMemo, useRef, useState } from "react";
import {
  Area,
  AreaChart,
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
  DEMAND_SECTOR_ORDER
} from "./chartTheme";
import {
  buildMonotoneBandPath,
  buildMonotoneLinePath,
  buildMonotoneSegments,
  computeNiceUpperBound,
  formatCompactTick,
  getAreaExtrusion,
  getSectorPalette,
  sanitizeId,
  usePrefersReducedMotion
} from "./chartColorUtils";
import { YEARS } from "../../data/baseData";
import { formatNumber } from "../../utils/format";

const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

const useAnimatedAreaRows = (targetRows, keys, reducedMotion) => {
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


// Round the slab outline itself, including its exposed end corners.
const roundedBand = (top, bottom) => {
  const points = [...top, ...bottom.slice().reverse()];
  const corners = points.map((p, i) => {
    const a = points[(i + points.length - 1) % points.length];
    const b = points[(i + 1) % points.length];
    const da = Math.hypot(a.x-p.x, a.y-p.y);
    const db = Math.hypot(b.x-p.x, b.y-p.y);
    const r = Math.min(7, da / 3, db / 3);
    return { p, a: { x:p.x+(a.x-p.x)*r/(da||1), y:p.y+(a.y-p.y)*r/(da||1) }, b: { x:p.x+(b.x-p.x)*r/(db||1), y:p.y+(b.y-p.y)*r/(db||1) } };
  });
  return corners.map(({p,a,b},i) => `${i ? 'L' : 'M'} ${a.x} ${a.y} Q ${p.x} ${p.y} ${b.x} ${b.y}`).join(' ')+' Z';
};

const StackedArea3DLayer = ({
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
  if (!xAxisMap || !yAxisMap || !offset || !rows.length) return null;
  const xAxis = Object.values(xAxisMap)[0];
  const yAxis = Object.values(yAxisMap)[0];
  if (!xAxis?.scale || !yAxis?.scale) return null;

  const xScale = xAxis.scale;
  const yScale = yAxis.scale;
  const { dx, dy } = getAreaExtrusion(offset.width);
  const baseY = yScale(0);
  const isCompact = chartWidth < 520;

  // Build cumulative stacked coordinates for every visible layer
  const cumPrev = rows.map(() => 0);
  const layers = visibleKeys.map((key) => {
    const bottomPts = [];
    const topPts = [];
    let hasPositive = false;

    rows.forEach((row, i) => {
      const val = Math.max(0, Number(row[key] ?? 0));
      if (val > 0) hasPositive = true;
      const x = xScale(row.year);
      const yBot = yScale(cumPrev[i]);
      cumPrev[i] += val;
      const yTop = yScale(cumPrev[i]);
      bottomPts.push({ x, y: yBot });
      topPts.push({ x, y: yTop });
    });

    return {
      key,
      keyIdx: allKeys.indexOf(key),
      bottomPts,
      topPts,
      hasPositive
    };
  });

  const activeLayers = layers.filter((l) => l.hasPositive);
  const lastIdx = rows.length - 1;
  const xFirst = activeLayers.length ? activeLayers[0].bottomPts[0].x : offset.left;
  const xLast = activeLayers.length ? activeLayers[0].bottomPts[lastIdx].x : offset.left + offset.width;
  const yTicks = typeof yScale.ticks === "function" ? yScale.ticks(6) : [];
  const gridRightX = Math.max(offset.left + offset.width, xLast + dx + 8);

  // Soft ground shadow path under the entire front baseline & right extrusion wall
  const groundShadowPath = [
    `M ${xFirst + 2} ${baseY + 2}`,
    `L ${xLast + dx + 6} ${baseY - dy * 0.2 + 2}`,
    `L ${xLast + dx + 3} ${baseY + 7}`,
    `L ${xFirst + 4} ${baseY + 6}`,
    "Z"
  ].join(" ");

  const topLayer = activeLayers[activeLayers.length - 1];
  const finalTotal = cumPrev[lastIdx] || 0;

  // Build smooth top surface ribbon for the uppermost visible layer
  const buildUpperTopSurface = (layer) => {
    const front = layer.topPts;
    const back = front.map((p) => ({ x: p.x + dx, y: p.y - dy }));
    const revFront = [...front].reverse();
    return [
      `M ${back[0].x.toFixed(2)} ${back[0].y.toFixed(2)}`,
      buildMonotoneSegments(back),
      `L ${revFront[0].x.toFixed(2)} ${revFront[0].y.toFixed(2)}`,
      buildMonotoneSegments(revFront),
      "Z"
    ].join(" ");
  };

  return (
    <g>
      {/* Continuous horizontal dashed grid lines extending cleanly behind the 3D right extrusion */}
      <g style={{ pointerEvents: "none" }}>
        {yTicks.map((t) => {
          const ty = yScale(t);
          if (!Number.isFinite(ty) || ty < offset.top - 4 || ty > baseY + 1) return null;
          return (
            <line
              key={`grid-h-${t}`}
              x1={offset.left}
              y1={ty}
              x2={gridRightX}
              y2={ty}
              stroke={CHART_THEME.grid}
              strokeWidth={1}
              strokeDasharray="4 4"
            />
          );
        })}
        {/* Baseline extending gently past right wall */}
        <line
          x1={offset.left}
          y1={baseY}
          x2={gridRightX}
          y2={baseY}
          stroke={CHART_THEME.axis}
          strokeWidth={1.5}
        />
        {/* Crisp left Y-axis line */}
        <line
          x1={offset.left}
          y1={offset.top}
          x2={offset.left}
          y2={baseY}
          stroke={CHART_THEME.axis}
          strokeWidth={1.5}
        />
      </g>

      {activeLayers.length > 0 && (
        <>
          {/* Soft ground shadow beneath chart */}
          <path
            d={groundShadowPath}
            fill={glossy ? "rgba(16, 40, 75, 0.38)" : "rgba(16, 40, 75, 0.11)"}
            filter={`url(#${ids.shadow})`}
            style={{ pointerEvents: "none" }}
          />

          {/* 1. Uppermost visible layer's continuous 3D top surface ribbon (drawn behind front & right walls) */}
          {topLayer && (() => {
            const pal = getSectorPalette(topLayer.key);
            const isOtherHovered = hoveredKey !== null && hoveredKey !== topLayer.key;
            return (
              <g
                onMouseEnter={() => onHover(topLayer.key)}
                onMouseLeave={onLeave}
                style={{
                  cursor: "pointer",
                  opacity: isOtherHovered ? 0.3 : 1,
                  transition: "opacity 220ms ease"
                }}
              >
                <path
                  d={buildUpperTopSurface(topLayer)}
                  fill={`url(#${ids.top[topLayer.keyIdx]})`}
                  stroke={pal.highlight}
                  strokeWidth={0.7}
                  strokeOpacity={0.7}
                  strokeLinejoin="round"
                />
                {/* Crisp highlight along back outer ridge */}
                <path
                  d={buildMonotoneLinePath(
                    topLayer.topPts.map((p) => ({ x: p.x + dx, y: p.y - dy }))
                  )}
                  fill="none"
                  stroke={pal.topLight}
                  strokeWidth={0.9}
                  strokeOpacity={0.65}
                  style={{ pointerEvents: "none" }}
                />
              </g>
            );
          })()}

          {/* 2. Right-side 3D extrusion faces for every visible sector layer */}
          {activeLayers.map((layer) => {
            const pal = getSectorPalette(layer.key);
            const topLast = layer.topPts[lastIdx];
            const botLast = layer.bottomPts[lastIdx];
            if (botLast.y - topLast.y <= 0.1) return null;
            const isHovered = hoveredKey === layer.key;
            const isOtherHovered = hoveredKey !== null && !isHovered;

            const sidePath = [
              `M ${topLast.x.toFixed(2)} ${topLast.y.toFixed(2)}`,
              `L ${(topLast.x + dx).toFixed(2)} ${(topLast.y - dy).toFixed(2)}`,
              `L ${(botLast.x + dx).toFixed(2)} ${(botLast.y - dy).toFixed(2)}`,
              `L ${botLast.x.toFixed(2)} ${botLast.y.toFixed(2)}`,
              "Z"
            ].join(" ");

            return (
              <path
                key={`side-${layer.key}`}
                d={sidePath}
                fill={`url(#${ids.side[layer.keyIdx]})`}
                stroke={pal.side}
                strokeWidth={0.45}
                strokeLinejoin="round"
                onMouseEnter={() => onHover(layer.key)}
                onMouseLeave={onLeave}
                style={{
                  cursor: "pointer",
                  opacity: isOtherHovered ? 0.28 : 1,
                  filter: isHovered ? "brightness(1.07)" : "none",
                  transition: "opacity 220ms ease, filter 220ms ease"
                }}
              />
            );
          })}

          {/* 3. Continuous stacked front area faces with vertical gradients and top bevel rims */}
          {activeLayers.map((layer, idx) => {
            const pal = getSectorPalette(layer.key);
            const isHovered = hoveredKey === layer.key;
            const isOtherHovered = hoveredKey !== null && !isHovered;
            const bandPath = glossy ? roundedBand(layer.topPts, layer.bottomPts) : buildMonotoneBandPath(layer.topPts, layer.bottomPts);
            const topCurvePath = buildMonotoneLinePath(layer.topPts);
            const topLast = layer.topPts[lastIdx];
            const botLast = layer.bottomPts[lastIdx];
            const isTop = idx === activeLayers.length - 1;

            return (
              <g
                key={`front-${layer.key}`}
                onMouseEnter={() => onHover(layer.key)}
                onMouseLeave={onLeave}
                style={{
                  cursor: "pointer",
                  opacity: isOtherHovered ? 0.26 : 1,
                  filter: isHovered ? "brightness(1.06)" : "none",
                  transition: "opacity 220ms ease, filter 220ms ease"
                }}
              >
                {glossy && <defs><clipPath id={`${ids.front[layer.keyIdx]}_round`}><path d={bandPath} /></clipPath></defs>}
                <g clipPath={glossy ? `url(#${ids.front[layer.keyIdx]}_round)` : undefined}>
                {/* Main continuous layer body */}
                <path
                  d={bandPath}
                  fill={`url(#${ids.front[layer.keyIdx]})`}
                />

                {/* Subtle inner bevel ribbon just below upper boundary for dimensional slab look */}
                <path
                  d={topCurvePath}
                  fill="none"
                  stroke={pal.top}
                  strokeWidth={glossy ? 5 : isTop ? 3.5 : 3}
                  strokeOpacity={0.62}
                  clipPath={`url(#${ids.clip})`}
                  style={{ pointerEvents: "none" }}
                />

                {/* Thin crisp upper highlight line */}
                <path
                  d={topCurvePath}
                  fill="none"
                  stroke={isHovered ? "#FFFFFF" : pal.highlight}
                  strokeWidth={glossy ? 2.5 : isHovered ? 2 : 1.25}
                  strokeOpacity={0.92}
                  style={{ pointerEvents: "none" }}
                />

                {/* Subtle dark seam just below top boundary on non-top layers for crisp separation */}
                {!isTop && (
                  <path
                    d={topCurvePath}
                    fill="none"
                    stroke="rgba(16, 40, 75, 0.14)"
                    strokeWidth={0.7}
                    transform="translate(0, -0.8)"
                    style={{ pointerEvents: "none" }}
                  />
                )}

                </g>
                {/* Vertical crease highlight at right extrusion edge */}
                {botLast.y - topLast.y > 2 && (
                  <line
                    x1={topLast.x - 0.35}
                    y1={topLast.y}
                    x2={botLast.x - 0.35}
                    y2={botLast.y}
                    stroke={pal.highlight}
                    strokeWidth={0.9}
                    strokeOpacity={0.6}
                    style={{ pointerEvents: "none" }}
                  />
                )}
              </g>
            );
          })}

          {/* 4. Final-year anchor marker & rounded total callout pill */}
          {topLayer && finalTotal > 0 && (() => {
            const topLast = topLayer.topPts[lastIdx];
            const pal = getSectorPalette(topLayer.key);
            const pillCenterX = Math.min(
              xLast + dx * 0.25,
              chartWidth - (isCompact ? 34 : 52)
            );
            return (
              <g style={{ pointerEvents: "none" }}>
                <circle
                  cx={topLast.x}
                  cy={topLast.y}
                  r={isCompact ? 3.5 : 4.5}
                  fill={pal.front}
                  stroke="#FFFFFF"
                  strokeWidth={2}
                  filter={`url(#${ids.pillShadow})`}
                />
                <ChartCalloutPill
                  x={pillCenterX}
                  y={topLast.y - dy - 10}
                  valueText={formatNumber(Math.round(finalTotal), 0)}
                  unitText={unit}
                  filterId={ids.pillShadow}
                  compact={isCompact}
                  pointer={true}
                />
              </g>
            );
          })()}
        </>
      )}
    </g>
  );
};

const Custom3DStackedArea = ({
  series = {},
  years = YEARS,
  unit = "TWh",
  yAxisLabel = "Energy Demand (TWh)",
  sectorOrder = DEMAND_SECTOR_ORDER,
  height = 350,
  glossy = false
}) => {
  const reactId = useId();
  const baseId = useMemo(() => `area3d_${sanitizeId(reactId)}`, [reactId]);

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
      clip: `${baseId}_clip`,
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

  const animatedRows = useAnimatedAreaRows(targetRows, orderedKeys, reducedMotion);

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

  const yUpper = useMemo(() => computeNiceUpperBound(maxTotal, 1.24), [maxTotal]);
  const isCompact = chartWidth < 520;
  const rightMargin = isCompact ? 42 : 58;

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
          <AreaChart
            data={targetRows}
            margin={{
              top: 52,
              right: rightMargin,
              left: isCompact ? 0 : 12,
              bottom: 6
            }}
          >
            <defs>
              {orderedKeys.map((key, idx) => {
                const pal = getSectorPalette(key);
                return (
                  <Fragment key={key}>
                    <linearGradient id={ids.front[idx]} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={glossy ? pal.topLight : pal.frontTop} />
                      {glossy && <stop offset="12%" stopColor={pal.frontTop} />}
                      <stop offset="45%" stopColor={pal.front} />
                      <stop offset="100%" stopColor={pal.frontBottom} />
                    </linearGradient>
                    <linearGradient id={ids.top[idx]} x1="0" y1="1" x2="0" y2="0">
                      <stop offset="0%" stopColor={pal.top} />
                      <stop offset="100%" stopColor={pal.topLight} />
                    </linearGradient>
                    <linearGradient id={ids.side[idx]} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={pal.sideTop} />
                      <stop offset="55%" stopColor={pal.side} />
                      <stop offset="100%" stopColor={pal.sideBottom} />
                    </linearGradient>
                  </Fragment>
                );
              })}
              <filter id={ids.shadow} x="-15%" y="-80%" width="130%" height="300%">
                <feGaussianBlur stdDeviation={glossy ? 6 : 3.5} />
              </filter>
              <filter id={ids.pillShadow} x="-25%" y="-35%" width="150%" height="185%">
                <feDropShadow
                  dx="0"
                  dy="2"
                  stdDeviation="2.5"
                  floodColor="#10284B"
                  floodOpacity="0.11"
                />
              </filter>
              <clipPath id={ids.clip}>
                <rect x="0" y="0" width={chartWidth + 100} height={height + 100} />
              </clipPath>
            </defs>

            <XAxis
              dataKey="year"
              tick={{ ...AXIS_STYLE.tick, fontSize: isCompact ? 11 : 12.5 }}
              tickLine={false}
              axisLine={false}
              dy={6}
            />
            <YAxis
              domain={[0, maxTotal > 0 ? yUpper : 100]}
              tick={{ ...AXIS_STYLE.yTick, fontSize: isCompact ? 10.5 : 12 }}
              tickLine={false}
              axisLine={false}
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
              cursor={{
                stroke: "rgba(16, 40, 75, 0.22)",
                strokeWidth: 1,
                strokeDasharray: "3 3"
              }}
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

            {/* Transparent Recharts series handle Y-axis scaling and hover tooltips accurately */}
            {orderedKeys.map((key) => (
              <Area
                key={key}
                type="monotone"
                dataKey={key}
                name={key}
                stackId="stack"
                fill="transparent"
                stroke="none"
                activeDot={false}
                hide={hiddenKeys.includes(key)}
                isAnimationActive={false}
                legendType="none"
              />
            ))}

            {/* Dimensional 2.5D stacked area layer engine */}
            <Customized
              component={
                <StackedArea3DLayer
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
          </AreaChart>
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

export default Custom3DStackedArea;
