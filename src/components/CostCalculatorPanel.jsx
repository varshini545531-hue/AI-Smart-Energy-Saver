import React from 'react';
import { Calculator } from 'lucide-react';
import { CURRENCIES } from '../data/energySimulation';

export default function CostCalculatorPanel({
  currencyCode,
  ratePerKwh,
  monthlyBudget,
  dailyKwh,
  solarOffsetKwh,
  peakMultiplier,
  tariffTier,
  aiSavedMonthlyCost,
  onCurrencyChange,
  onRateChange,
  onBudgetChange,
}) {
  const sym = CURRENCIES[currencyCode].symbol;
  const netDailyKwh = Math.max(0.4, dailyKwh - solarOffsetKwh);
  const effectiveRate = ratePerKwh * peakMultiplier;
  const projectedDailyCost = netDailyKwh * effectiveRate;
  const projectedMonthlyCost = projectedDailyCost * 30;
  const budgetRatio = monthlyBudget > 0 ? (projectedMonthlyCost / monthlyBudget) * 100 : 0;
  const clampedPct = Math.min(100, Math.round(budgetRatio));

  return (
    <section className="panel-card">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">
            <Calculator size={18} />
            Electricity Cost &amp; Tariff Calculator
          </h2>
          <p className="panel-subtitle">
            Active Tier: {tariffTier} · Solar Net Offset: -{solarOffsetKwh.toFixed(1)} kWh/day
          </p>
        </div>

        <select
          aria-label="Select currency"
          className="select-control"
          value={currencyCode}
          onChange={(e) => onCurrencyChange(e.target.value)}
        >
          {Object.entries(CURRENCIES).map(([code, cfg]) => (
            <option key={code} value={code}>
              {cfg.label}
            </option>
          ))}
        </select>
      </div>

      <div className="cost-grid">
        <div className="cost-box">
          <span>Estimated Daily Bill</span>
          <strong style={{ color: '#22d3ee' }}>
            {sym}
            {projectedDailyCost.toFixed(2)}
          </strong>
        </div>
        <div className="cost-box">
          <span>Projected 30-Day Bill</span>
          <strong>
            {sym}
            {projectedMonthlyCost.toFixed(2)}
          </strong>
        </div>
        <div className="cost-box">
          <span>Net Grid Consumption</span>
          <strong>{netDailyKwh.toFixed(1)} kWh/d</strong>
        </div>
        <div className="cost-box">
          <span>AI Monthly Savings</span>
          <strong style={{ color: '#34d399' }}>
            {sym}
            {aiSavedMonthlyCost.toFixed(2)}
          </strong>
        </div>
      </div>

      <div className="input-group">
        <label htmlFor="tariff-rate-input">
          <span>Base Tariff Rate ({sym}/kWh)</span>
          <span style={{ color: '#22d3ee', fontFamily: 'JetBrains Mono, monospace' }}>
            Effective: {sym}
            {effectiveRate.toFixed(3)}/kWh
          </span>
        </label>
        <input
          id="tariff-rate-input"
          className="input-field"
          type="number"
          min="0.01"
          max="50"
          step="0.01"
          value={ratePerKwh}
          onChange={(e) => onRateChange(Math.max(0.01, Number(e.target.value) || 0.01))}
        />
      </div>

      <div className="input-group">
        <label htmlFor="budget-slider">
          <span>Monthly Bill Budget Cap</span>
          <span style={{ fontFamily: 'JetBrains Mono, monospace', color: '#f1f5f9' }}>
            {sym}
            {monthlyBudget} ({clampedPct}% projected)
          </span>
        </label>
        <input
          id="budget-slider"
          className="cyan-slider"
          type="range"
          min={currencyCode === 'INR' ? 1000 : 50}
          max={currencyCode === 'INR' ? 15000 : 600}
          step={currencyCode === 'INR' ? 250 : 10}
          value={monthlyBudget}
          onChange={(e) => onBudgetChange(Number(e.target.value))}
        />
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{
              width: `${clampedPct}%`,
              background:
                budgetRatio > 95
                  ? '#f43f5e'
                  : budgetRatio > 78
                  ? '#f59e0b'
                  : '#22d3ee',
            }}
          />
        </div>
      </div>
    </section>
  );
}
