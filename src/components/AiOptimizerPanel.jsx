import React from 'react';
import { Sparkles, CheckCircle2, ArrowRight, Zap } from 'lucide-react';

export default function AiOptimizerPanel({
  suggestions,
  currencySymbol,
  onApplySuggestion,
  onAutoOptimizeAll,
}) {
  const pending = suggestions.filter((s) => !s.applied);
  const potentialMonthlySavings = pending.reduce(
    (sum, s) => sum + s.monthlySavings,
    0
  );
  const potentialCo2 = pending.reduce((sum, s) => sum + s.co2KgMonthly, 0);

  return (
    <section className="panel-card">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">
            <Sparkles size={18} />
            AI Power-Saving Advisor
          </h2>
          <p className="panel-subtitle">
            {pending.length > 0
              ? `${pending.length} actionable optimizations can save ${currencySymbol}${potentialMonthlySavings.toFixed(
                  2
                )}/mo & ${potentialCo2.toFixed(1)} kg CO₂`
              : 'All AI power-saving optimizations are currently active'}
          </p>
        </div>

        <button
          type="button"
          className="control-pill primary"
          onClick={onAutoOptimizeAll}
          disabled={pending.length === 0}
        >
          <Zap size={15} />
          {pending.length > 0 ? 'Auto-Optimize All' : 'Fully Optimized'}
        </button>
      </div>

      <div className="ai-list">
        {suggestions.map((item) => (
          <article
            key={item.id}
            className={`ai-card ${item.applied ? 'applied' : ''}`}
          >
            <div className="ai-card-head">
              <div className="ai-tag-row">
                <span className={`ai-priority ${item.priority}`}>
                  {item.priority} impact
                </span>
                <span className="ai-confidence">AI Confidence {item.confidence}</span>
              </div>
              {item.applied && (
                <span className="trend-chip good">
                  <CheckCircle2 size={13} /> Active
                </span>
              )}
            </div>

            <h3 className="ai-title">{item.title}</h3>
            <p className="ai-desc">{item.description}</p>

            <div className="ai-footer">
              <div className="ai-savings-metrics">
                <span>-{item.kwhSavedDaily} kWh/day</span>
                <span>
                  Save {currencySymbol}
                  {item.monthlySavings.toFixed(2)}/mo
                </span>
                <span>-{item.co2KgMonthly} kg CO₂</span>
              </div>

              <button
                type="button"
                className="btn-apply-ai"
                disabled={item.applied}
                onClick={() => onApplySuggestion(item)}
              >
                {item.applied ? (
                  <>
                    <CheckCircle2 size={14} /> Applied
                  </>
                ) : (
                  <>
                    Apply Fix <ArrowRight size={14} />
                  </>
                )}
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
