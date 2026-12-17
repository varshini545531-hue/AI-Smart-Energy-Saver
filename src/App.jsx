import React, { useState, useEffect, useMemo } from 'react';
import {
  Zap,
  LayoutDashboard,
  Cpu,
  BarChart3,
  Sparkles,
  Bell,
  Play,
  Pause,
  Flame,
  TrendingDown,
  DollarSign,
  Leaf,
  Menu,
  X,
  Gauge,
} from 'lucide-react';
import {
  CURRENCIES,
  SCENARIOS,
  INITIAL_APPLIANCES,
  INITIAL_ALERTS,
  getApplianceWatts,
  getApplianceDailyKwh,
  buildHourlySeries,
  buildWeeklySeries,
  buildMonthlySeries,
  computeAiSuggestions,
} from './data/energySimulation';
import { EnergyUsageChart, ApplianceBreakdownChart } from './components/EnergyCharts';
import AppliancesPanel from './components/AppliancesPanel';
import AiOptimizerPanel from './components/AiOptimizerPanel';
import CostCalculatorPanel from './components/CostCalculatorPanel';
import AlertsPanel from './components/AlertsPanel';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'appliances', label: 'Appliances', icon: Cpu },
  { id: 'analytics', label: 'Analytics & Cost', icon: BarChart3 },
  { id: 'ai', label: 'AI Optimizer', icon: Sparkles },
  { id: 'alerts', label: 'Alerts', icon: Bell },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [appliances, setAppliances] = useState(INITIAL_APPLIANCES);
  const [alerts, setAlerts] = useState(INITIAL_ALERTS);
  const [scenarioKey, setScenarioKey] = useState('normal');
  const [isLive, setIsLive] = useState(true);
  const [tick, setTick] = useState(0);
  const [timeframe, setTimeframe] = useState('24h');

  const [currencyCode, setCurrencyCode] = useState('USD');
  const [ratePerKwh, setRatePerKwh] = useState(CURRENCIES.USD.defaultRate);
  const [monthlyBudget, setMonthlyBudget] = useState(CURRENCIES.USD.defaultBudget);

  useEffect(() => {
    if (!isLive) return undefined;
    const timer = setInterval(() => {
      setTick((prev) => prev + 1);
    }, 2200);
    return () => clearInterval(timer);
  }, [isLive]);

  const scenario = SCENARIOS[scenarioKey];
  const currencySymbol = CURRENCIES[currencyCode].symbol;
  const effectiveRate = ratePerKwh * scenario.peakMultiplier;

  const appliancesWithWatts = useMemo(() => {
    return appliances.map((device, idx) => {
      const wave =
        device.status === 'active' || device.status === 'eco'
          ? Math.round(Math.sin(tick * 0.9 + idx * 1.7) * Math.max(8, device.ratedWatts * 0.025))
          : 0;
      return {
        ...device,
        liveWatts: getApplianceWatts(device, scenario.multiplier, wave),
      };
    });
  }, [appliances, scenario.multiplier, tick]);

  const totalWatts = useMemo(
    () => appliancesWithWatts.reduce((sum, item) => sum + item.liveWatts, 0),
    [appliancesWithWatts]
  );

  const totalKw = totalWatts / 1000;
  const netGridKw = Math.max(0.15, totalKw - scenario.solarOffsetKw);

  const dailyKwh = useMemo(
    () =>
      appliances.reduce((sum, item) => sum + getApplianceDailyKwh(item), 0) *
      scenario.multiplier,
    [appliances, scenario.multiplier]
  );

  const solarOffsetKwh = Number((scenario.solarOffsetKw * 6.2).toFixed(1));
  const netDailyKwh = Math.max(0.4, dailyKwh - solarOffsetKwh);
  const projectedMonthlyCost = netDailyKwh * effectiveRate * 30;

  const suggestions = useMemo(
    () => computeAiSuggestions(appliances, ratePerKwh, scenario.peakMultiplier),
    [appliances, ratePerKwh, scenario.peakMultiplier]
  );

  const activeSavingsCost = useMemo(
    () =>
      suggestions
        .filter((s) => s.applied)
        .reduce((sum, s) => sum + s.monthlySavings, 0),
    [suggestions]
  );

  const pendingSuggestionsCount = suggestions.filter((s) => !s.applied).length;
  const unresolvedAlertsCount = alerts.filter((a) => !a.resolved).length;

  const efficiencyScore = useMemo(() => {
    const ecoOrOff = appliances.filter(
      (a) => a.status === 'eco' || a.status === 'off'
    ).length;
    const base = Math.round(58 + (ecoOrOff / Math.max(1, appliances.length)) * 38);
    return Math.min(99, scenarioKey === 'surge' ? base - 8 : base);
  }, [appliances, scenarioKey]);

  const chartSeries = useMemo(() => {
    if (timeframe === '7d') return buildWeeklySeries(dailyKwh);
    if (timeframe === '30d') return buildMonthlySeries(dailyKwh);
    return buildHourlySeries(totalKw, scenario.solarOffsetKw);
  }, [timeframe, dailyKwh, totalKw, scenario.solarOffsetKw]);

  const liveVoltage = (
    scenario.voltageBase + Math.sin(tick * 0.7) * 1.1
  ).toFixed(1);
  const liveFrequency = (50.0 + Math.cos(tick * 0.5) * 0.04).toFixed(2);
  const powerFactor = (0.96 - (scenarioKey === 'surge' ? 0.04 : 0)).toFixed(2);

  // Handlers
  const handleTogglePower = (id) => {
    setAppliances((prev) =>
      prev.map((d) =>
        d.id === id ? { ...d, status: d.status === 'off' ? 'active' : 'off' } : d
      )
    );
  };

  const handleToggleEco = (id) => {
    setAppliances((prev) =>
      prev.map((d) =>
        d.id === id ? { ...d, status: d.status === 'eco' ? 'active' : 'eco' } : d
      )
    );
  };

  const handleAddAppliance = (newDevice) => {
    setAppliances((prev) => [newDevice, ...prev]);
    setAlerts((prev) => [
      {
        id: `al-${Date.now()}`,
        severity: 'info',
        title: `New Smart Device Paired: ${newDevice.name}`,
        message: `Registered in ${newDevice.room} (${newDevice.ratedWatts} W rated). AI baseline profiling started.`,
        timestamp: 'Just now',
        applianceId: newDevice.id,
        suggestedAction: null,
        resolved: false,
      },
      ...prev,
    ]);
  };

  const handleApplySuggestion = (suggestion) => {
    setAppliances((prev) =>
      prev.map((d) =>
        d.id === suggestion.applianceId
          ? { ...d, status: suggestion.targetStatus }
          : d
      )
    );
    setAlerts((prev) =>
      prev.map((a) =>
        a.applianceId === suggestion.applianceId ? { ...a, resolved: true } : a
      )
    );
  };

  const handleAutoOptimizeAll = () => {
    const targetMap = new Map(
      suggestions.map((s) => [s.applianceId, s.targetStatus])
    );
    setAppliances((prev) =>
      prev.map((d) =>
        targetMap.has(d.id) ? { ...d, status: targetMap.get(d.id) } : d
      )
    );
    setAlerts((prev) =>
      prev.map((a) => (a.applianceId ? { ...a, resolved: true } : a))
    );
  };

  const handleResolveAlert = (id) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, resolved: true } : a))
    );
  };

  const handleApplyAlertFix = (alert) => {
    if (alert.applianceId) {
      const targetStatus = alert.applianceId === 'media-1' ? 'off' : 'eco';
      setAppliances((prev) =>
        prev.map((d) =>
          d.id === alert.applianceId ? { ...d, status: targetStatus } : d
        )
      );
    }
    handleResolveAlert(alert.id);
  };

  const handleClearResolved = () => {
    setAlerts((prev) => prev.filter((a) => !a.resolved));
  };

  const handleSimulateSurge = () => {
    setScenarioKey('surge');
    setAppliances((prev) =>
      prev.map((d) =>
        d.id === 'hvac-1' || d.id === 'ev-1' || d.id === 'washer-1'
          ? { ...d, status: 'active' }
          : d
      )
    );
    setAlerts((prev) => [
      {
        id: `al-surge-${Date.now()}`,
        severity: 'critical',
        title: 'Simulated Grid Load Surge & Voltage Dip',
        message:
          'Simultaneous HVAC, EV Wallbox, and Washer/Dryer load triggered 1.65× critical peak tariff alert.',
        timestamp: 'Just now',
        applianceId: 'ev-1',
        suggestedAction: 'Throttle EV to Eco',
        resolved: false,
      },
      ...prev,
    ]);
  };

  const handleCurrencyChange = (nextCode) => {
    setCurrencyCode(nextCode);
    setRatePerKwh(CURRENCIES[nextCode].defaultRate);
    setMonthlyBudget(CURRENCIES[nextCode].defaultBudget);
  };

  const activeDeviceCount = appliances.filter((a) => a.status !== 'off').length;

  return (
    <div className="app-shell">
      <div
        className={`sidebar-overlay ${mobileNavOpen ? 'open' : ''}`}
        onClick={() => setMobileNavOpen(false)}
      />

      <aside className={`sidebar ${mobileNavOpen ? 'open' : ''}`}>
        <div className="brand-block">
          <div className="brand-logo">
            <Zap size={22} />
          </div>
          <div>
            <h2 className="brand-title">AI Smart Energy</h2>
            <div className="brand-subtitle">Power Saver System</div>
          </div>
        </div>

        <div className="nav-section-label">Monitoring Console</div>
        <nav className="nav-list" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const badge =
              item.id === 'alerts' && unresolvedAlertsCount > 0
                ? unresolvedAlertsCount
                : item.id === 'ai' && pendingSuggestionsCount > 0
                ? pendingSuggestionsCount
                : null;

            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileNavOpen(false);
                }}
              >
                <span className="nav-item-left">
                  <Icon size={17} />
                  {item.label}
                </span>
                {badge !== null && (
                  <span className={`nav-badge ${item.id === 'ai' ? 'cyan' : ''}`}>
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="grid-status-box">
            <div className="grid-status-top">
              <span className="pulse-label">
                <span className={`pulse-dot ${isLive ? '' : 'paused'}`} />
                {isLive ? 'Telemetry Live' : 'Stream Paused'}
              </span>
              <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>5G Smart Meter</span>
            </div>

            <div className="grid-telemetry-mini">
              <div>
                <span>Voltage</span>
                <strong>{liveVoltage} V</strong>
              </div>
              <div>
                <span>Frequency</span>
                <strong>{liveFrequency} Hz</strong>
              </div>
              <div>
                <span>Power Factor</span>
                <strong>{powerFactor} PF</strong>
              </div>
              <div>
                <span>Solar Offset</span>
                <strong>{scenario.solarOffsetKw.toFixed(2)} kW</strong>
              </div>
            </div>
          </div>
        </div>
      </aside>

      <div className="main-wrapper">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileNavOpen((o) => !o)}
              aria-label="Toggle navigation menu"
            >
              {mobileNavOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
            <div className="page-heading">
              <h1>
                AI Smart Energy Saver
                <span className="trend-chip good" style={{ fontSize: '0.7rem' }}>
                  Score {efficiencyScore}/100
                </span>
              </h1>
              <p>Monitoring and Power Saving System · Real-time Grid &amp; Appliance Control</p>
            </div>
          </div>

          <div className="topbar-controls">
            <select
              aria-label="Grid scenario preset"
              className="select-control"
              value={scenarioKey}
              onChange={(e) => setScenarioKey(e.target.value)}
            >
              {Object.entries(SCENARIOS).map(([key, cfg]) => (
                <option key={key} value={key}>
                  {cfg.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="control-pill"
              onClick={() => setIsLive((prev) => !prev)}
            >
              {isLive ? <Pause size={14} /> : <Play size={14} />}
              {isLive ? 'Pause Live' : 'Resume Live'}
            </button>

            <button
              type="button"
              className="control-pill warn"
              onClick={handleSimulateSurge}
            >
              <Flame size={14} />
              Simulate Surge
            </button>
          </div>
        </header>

        <main className="content-area">
          {/* KPI Summary Row */}
          <section className="kpi-grid" aria-label="Key Energy Metrics">
            <div className="kpi-card">
              <div className="kpi-top">
                <span className="kpi-label">Live Power Demand</span>
                <div className="kpi-icon">
                  <Gauge size={17} />
                </div>
              </div>
              <div className="kpi-value-row">
                <span className="kpi-value">{totalKw.toFixed(2)}</span>
                <span className="kpi-unit">kW</span>
              </div>
              <div className="kpi-meta">
                <span>Net Grid: {netGridKw.toFixed(2)} kW</span>
                <span className={`trend-chip ${totalKw > 5.2 ? 'bad' : 'good'}`}>
                  {activeDeviceCount}/{appliances.length} active
                </span>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-top">
                <span className="kpi-label">Est. Daily Consumption</span>
                <div className="kpi-icon amber">
                  <Zap size={17} />
                </div>
              </div>
              <div className="kpi-value-row">
                <span className="kpi-value">{dailyKwh.toFixed(1)}</span>
                <span className="kpi-unit">kWh</span>
              </div>
              <div className="kpi-meta">
                <span>Solar Offset: -{solarOffsetKwh} kWh</span>
                <span className="trend-chip good">
                  <TrendingDown size={12} /> Net {netDailyKwh.toFixed(1)} kWh
                </span>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-top">
                <span className="kpi-label">Projected Monthly Bill</span>
                <div className="kpi-icon violet">
                  <DollarSign size={17} />
                </div>
              </div>
              <div className="kpi-value-row">
                <span className="kpi-value">
                  {currencySymbol}
                  {projectedMonthlyCost.toFixed(0)}
                </span>
                <span className="kpi-unit">/mo</span>
              </div>
              <div className="kpi-meta">
                <span>
                  Rate: {currencySymbol}
                  {effectiveRate.toFixed(2)}/kWh
                </span>
                <span
                  className={`trend-chip ${
                    projectedMonthlyCost > monthlyBudget ? 'bad' : 'good'
                  }`}
                >
                  {projectedMonthlyCost > monthlyBudget ? 'Over Budget' : 'Within Cap'}
                </span>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-top">
                <span className="kpi-label">AI Savings Realized</span>
                <div className="kpi-icon emerald">
                  <Leaf size={17} />
                </div>
              </div>
              <div className="kpi-value-row">
                <span className="kpi-value">
                  {currencySymbol}
                  {activeSavingsCost.toFixed(1)}
                </span>
                <span className="kpi-unit">/mo</span>
              </div>
              <div className="kpi-meta">
                <span>{pendingSuggestionsCount} tips pending</span>
                <span className="trend-chip good">
                  Eco Score {efficiencyScore}%
                </span>
              </div>
            </div>
          </section>

          {activeTab === 'overview' && (
            <>
              <div className="grid-2-1">
                <EnergyUsageChart
                  series={chartSeries}
                  timeframe={timeframe}
                  onTimeframeChange={setTimeframe}
                />
                <ApplianceBreakdownChart
                  appliancesWithWatts={appliancesWithWatts}
                  totalWatts={totalWatts}
                />
              </div>

              <div className="grid-2">
                <AiOptimizerPanel
                  suggestions={suggestions}
                  currencySymbol={currencySymbol}
                  onApplySuggestion={handleApplySuggestion}
                  onAutoOptimizeAll={handleAutoOptimizeAll}
                />
                <CostCalculatorPanel
                  currencyCode={currencyCode}
                  ratePerKwh={ratePerKwh}
                  monthlyBudget={monthlyBudget}
                  dailyKwh={dailyKwh}
                  solarOffsetKwh={solarOffsetKwh}
                  peakMultiplier={scenario.peakMultiplier}
                  tariffTier={scenario.tariffTier}
                  aiSavedMonthlyCost={activeSavingsCost}
                  onCurrencyChange={handleCurrencyChange}
                  onRateChange={setRatePerKwh}
                  onBudgetChange={setMonthlyBudget}
                />
              </div>

              <AppliancesPanel
                appliancesWithWatts={appliancesWithWatts}
                currencySymbol={currencySymbol}
                effectiveRate={effectiveRate}
                onTogglePower={handleTogglePower}
                onToggleEco={handleToggleEco}
                onAddAppliance={handleAddAppliance}
                compact
              />

              <AlertsPanel
                alerts={alerts}
                onResolveAlert={handleResolveAlert}
                onApplyAlertFix={handleApplyAlertFix}
                onClearResolved={handleClearResolved}
              />
            </>
          )}

          {activeTab === 'appliances' && (
            <AppliancesPanel
              appliancesWithWatts={appliancesWithWatts}
              currencySymbol={currencySymbol}
              effectiveRate={effectiveRate}
              onTogglePower={handleTogglePower}
              onToggleEco={handleToggleEco}
              onAddAppliance={handleAddAppliance}
            />
          )}

          {activeTab === 'analytics' && (
            <>
              <div className="grid-2-1">
                <EnergyUsageChart
                  series={chartSeries}
                  timeframe={timeframe}
                  onTimeframeChange={setTimeframe}
                />
                <ApplianceBreakdownChart
                  appliancesWithWatts={appliancesWithWatts}
                  totalWatts={totalWatts}
                />
              </div>
              <CostCalculatorPanel
                currencyCode={currencyCode}
                ratePerKwh={ratePerKwh}
                monthlyBudget={monthlyBudget}
                dailyKwh={dailyKwh}
                solarOffsetKwh={solarOffsetKwh}
                peakMultiplier={scenario.peakMultiplier}
                tariffTier={scenario.tariffTier}
                aiSavedMonthlyCost={activeSavingsCost}
                onCurrencyChange={handleCurrencyChange}
                onRateChange={setRatePerKwh}
                onBudgetChange={setMonthlyBudget}
              />
            </>
          )}

          {activeTab === 'ai' && (
            <AiOptimizerPanel
              suggestions={suggestions}
              currencySymbol={currencySymbol}
              onApplySuggestion={handleApplySuggestion}
              onAutoOptimizeAll={handleAutoOptimizeAll}
            />
          )}

          {activeTab === 'alerts' && (
            <AlertsPanel
              alerts={alerts}
              onResolveAlert={handleResolveAlert}
              onApplyAlertFix={handleApplyAlertFix}
              onClearResolved={handleClearResolved}
            />
          )}
        </main>
      </div>
    </div>
  );
}
