import React, { useState } from 'react';
import { Activity, PieChart } from 'lucide-react';

const CHART_W = 680;
const CHART_H = 250;
const PAD = { top: 20, right: 20, bottom: 32, left: 46 };

function buildSmoothPath(points) {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

export function EnergyUsageChart({ series, timeframe, onTimeframeChange }) {
  const [hoverIdx, setHoverIdx] = useState(null);

  const unit = timeframe === '24h' ? 'kW' : 'kWh';
  const innerW = CHART_W - PAD.left - PAD.right;
  const innerH = CHART_H - PAD.top - PAD.bottom;

  const maxVal = Math.max(
    1,
    ...series.flatMap((d) => [d.consumption, d.unoptimized, d.solar])
  );
  const yCeiling = Math.ceil(maxVal * 1.15 * 10) / 10;

  const mapPoint = (val, idx) => {
    const x =
      PAD.left +
      (series.length > 1 ? (idx / (series.length - 1)) * innerW : innerW / 2);
    const y = PAD.top + innerH - (val / yCeiling) * innerH;
    return { x, y };
  };

  const consPoints = series.map((d, i) => mapPoint(d.consumption, i));
  const basePoints = series.map((d, i) => mapPoint(d.unoptimized, i));
  const solarPoints = series.map((d, i) => mapPoint(d.solar, i));

  const consLine = buildSmoothPath(consPoints);
  const baseLine = buildSmoothPath(basePoints);
  const solarLine = buildSmoothPath(solarPoints);

  const consArea =
    consPoints.length > 0
      ? `${consLine} L ${consPoints[consPoints.length - 1].x} ${
          PAD.top + innerH
        } L ${consPoints[0].x} ${PAD.top + innerH} Z`
      : '';

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => ({
    y: PAD.top + innerH - t * innerH,
    label: (yCeiling * t).toFixed(yCeiling >= 10 ? 0 : 1),
  }));

  const hovered = hoverIdx !== null ? series[hoverIdx] : null;
  const hoveredPoint = hoverIdx !== null ? consPoints[hoverIdx] : null;

  return (
    <section className="panel-card">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">
            <Activity size={18} />
            Energy Usage &amp; AI Optimization Profile
          </h2>
          <p className="panel-subtitle">
            Live load curve vs. unoptimized baseline &amp; rooftop solar contribution
          </p>
        </div>

        <div className="segmented-tabs" role="tablist" aria-label="Chart timeframe">
          {[
            { id: '24h', label: '24H Live' },
            { id: '7d', label: '7 Days' },
            { id: '30d', label: '30 Days' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={timeframe === tab.id}
              className={`segmented-tab ${timeframe === tab.id ? 'active' : ''}`}
              onClick={() => {
                setHoverIdx(null);
                onTimeframeChange(tab.id);
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="chart-wrapper">
        <svg
          className="svg-chart"
          viewBox={`0 0 ${CHART_W} ${CHART_H}`}
          onMouseLeave={() => setHoverIdx(null)}
        >
          <defs>
            <linearGradient id="cyanAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.38" />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {yTicks.map((tick, i) => (
            <g key={i}>
              <line
                x1={PAD.left}
                y1={tick.y}
                x2={CHART_W - PAD.right}
                y2={tick.y}
                stroke="rgba(148, 163, 184, 0.12)"
                strokeDasharray="4 4"
              />
              <text
                x={PAD.left - 8}
                y={tick.y + 4}
                textAnchor="end"
                fill="#64748b"
                fontSize="11"
                fontFamily="JetBrains Mono, monospace"
              >
                {tick.label}
              </text>
            </g>
          ))}

          {consArea && <path d={consArea} fill="url(#cyanAreaGrad)" />}

          {baseLine && (
            <path
              d={baseLine}
              fill="none"
              stroke="#f59e0b"
              strokeWidth="2"
              strokeDasharray="6 5"
              opacity="0.75"
            />
          )}

          {solarLine && (
            <path
              d={solarLine}
              fill="none"
              stroke="#34d399"
              strokeWidth="2"
              opacity="0.88"
            />
          )}

          {consLine && (
            <path
              d={consLine}
              fill="none"
              stroke="#22d3ee"
              strokeWidth="3"
              strokeLinecap="round"
            />
          )}

          {hoveredPoint && (
            <line
              x1={hoveredPoint.x}
              y1={PAD.top}
              x2={hoveredPoint.x}
              y2={PAD.top + innerH}
              stroke="rgba(34, 211, 238, 0.45)"
              strokeDasharray="3 3"
            />
          )}

          {series.map((item, idx) => {
            const pt = consPoints[idx];
            const showLabel =
              series.length <= 8 || idx % 2 === 0 || idx === series.length - 1;
            const colW = innerW / Math.max(1, series.length);
            return (
              <g key={item.label}>
                {showLabel && (
                  <text
                    x={pt.x}
                    y={CHART_H - 8}
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontSize="11"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {item.label}
                  </text>
                )}

                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={hoverIdx === idx ? 5.5 : 3.2}
                  fill={hoverIdx === idx ? '#67e8f9' : '#22d3ee'}
                  stroke="#040914"
                  strokeWidth="2"
                />

                <rect
                  x={pt.x - colW / 2}
                  y={PAD.top}
                  width={colW}
                  height={innerH}
                  fill="transparent"
                  style={{ cursor: 'crosshair' }}
                  onMouseEnter={() => setHoverIdx(idx)}
                />
              </g>
            );
          })}
        </svg>

        {hovered && hoveredPoint && (
          <div
            className="chart-tooltip"
            style={{
              left: `${Math.min(72, Math.max(8, (hoveredPoint.x / CHART_W) * 100 - 8))}%`,
              top: '12px',
            }}
          >
            <div className="chart-tooltip-title">{hovered.label}</div>
            <div className="chart-tooltip-row" style={{ color: '#22d3ee' }}>
              <span>Smart Load</span>
              <strong>
                {hovered.consumption} {unit}
              </strong>
            </div>
            <div className="chart-tooltip-row" style={{ color: '#fbbf24' }}>
              <span>Unoptimized</span>
              <strong>
                {hovered.unoptimized} {unit}
              </strong>
            </div>
            <div className="chart-tooltip-row" style={{ color: '#34d399' }}>
              <span>Solar Offset</span>
              <strong>
                {hovered.solar} {unit}
              </strong>
            </div>
          </div>
        )}
      </div>

      <div className="chart-legend">
        <span className="legend-dot">
          <span className="legend-swatch" style={{ background: '#22d3ee' }} />
          Active Smart Load ({unit})
        </span>
        <span className="legend-dot">
          <span className="legend-swatch" style={{ background: '#f59e0b' }} />
          Unoptimized Baseline ({unit})
        </span>
        <span className="legend-dot">
          <span className="legend-swatch" style={{ background: '#34d399' }} />
          Solar Offset ({unit})
        </span>
      </div>
    </section>
  );
}

const SLICE_COLORS = ['#22d3ee', '#38bdf8', '#34d399', '#a78bfa', '#fbbf24', '#fb7185'];

export function ApplianceBreakdownChart({ appliancesWithWatts, totalWatts }) {
  const categoryTotals = appliancesWithWatts.reduce((acc, item) => {
    if (item.liveWatts <= 0) return acc;
    acc[item.category] = (acc[item.category] || 0) + item.liveWatts;
    return acc;
  }, {});

  const entries = Object.entries(categoryTotals)
    .map(([name, watts], index) => ({
      name,
      watts,
      pct: totalWatts > 0 ? Math.round((watts / totalWatts) * 100) : 0,
      color: SLICE_COLORS[index % SLICE_COLORS.length],
    }))
    .sort((a, b) => b.watts - a.watts);

  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  let cumulative = 0;

  return (
    <section className="panel-card">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">
            <PieChart size={18} />
            Load Share by System
          </h2>
          <p className="panel-subtitle">Real-time distribution across active zones</p>
        </div>
      </div>

      <div className="donut-layout">
        <div className="donut-center-wrap">
          <svg viewBox="0 0 168 168" width="168" height="168">
            <circle
              cx="84"
              cy="84"
              r={radius}
              fill="none"
              stroke="rgba(15, 33, 66, 0.9)"
              strokeWidth="18"
            />
            {entries.map((entry) => {
              const fraction = totalWatts > 0 ? entry.watts / totalWatts : 0;
              const dash = fraction * circumference;
              const offset = -cumulative * circumference;
              cumulative += fraction;
              return (
                <circle
                  key={entry.name}
                  cx="84"
                  cy="84"
                  r={radius}
                  fill="none"
                  stroke={entry.color}
                  strokeWidth="18"
                  strokeDasharray={`${dash} ${circumference}`}
                  strokeDashoffset={offset}
                  transform="rotate(-90 84 84)"
                  strokeLinecap="butt"
                />
              );
            })}
          </svg>
          <div className="donut-center-label">
            <strong>{(totalWatts / 1000).toFixed(2)} kW</strong>
            <span>Live Draw</span>
          </div>
        </div>

        <div className="breakdown-list">
          {entries.length === 0 ? (
            <p className="panel-subtitle">All appliances are currently powered off.</p>
          ) : (
            entries.slice(0, 5).map((entry) => (
              <div key={entry.name} className="breakdown-row">
                <div className="breakdown-row-head">
                  <span className="breakdown-name">
                    <span
                      className="legend-swatch"
                      style={{ background: entry.color }}
                    />
                    {entry.name}
                  </span>
                  <span className="breakdown-val">
                    {entry.watts} W ({entry.pct}%)
                  </span>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${entry.pct}%`, background: entry.color }}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
