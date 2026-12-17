import React, { useState } from 'react';
import { Bell, AlertTriangle, Info, ShieldAlert, Check } from 'lucide-react';

export default function AlertsPanel({
  alerts,
  onResolveAlert,
  onApplyAlertFix,
  onClearResolved,
}) {
  const [severityFilter, setSeverityFilter] = useState('all');

  const visibleAlerts = alerts.filter((a) =>
    severityFilter === 'all' ? true : a.severity === severityFilter
  );

  const unresolvedCount = alerts.filter((a) => !a.resolved).length;

  return (
    <section className="panel-card">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">
            <Bell size={18} />
            Power Anomalies &amp; Grid Alerts
          </h2>
          <p className="panel-subtitle">
            {unresolvedCount} active alert{unresolvedCount === 1 ? '' : 's'} requiring review
          </p>
        </div>

        <button
          type="button"
          className="control-pill"
          onClick={onClearResolved}
        >
          Clear Resolved
        </button>
      </div>

      <div className="filter-pills">
        {['all', 'critical', 'warning', 'info'].map((lvl) => (
          <button
            key={lvl}
            type="button"
            className={`filter-pill ${severityFilter === lvl ? 'active' : ''}`}
            onClick={() => setSeverityFilter(lvl)}
          >
            {lvl.charAt(0).toUpperCase() + lvl.slice(1)}
          </button>
        ))}
      </div>

      <div className="alerts-list">
        {visibleAlerts.length === 0 ? (
          <p className="panel-subtitle">No alerts match the selected filter.</p>
        ) : (
          visibleAlerts.map((alert) => {
            const Icon =
              alert.severity === 'critical'
                ? ShieldAlert
                : alert.severity === 'warning'
                ? AlertTriangle
                : Info;

            return (
              <div
                key={alert.id}
                className={`alert-item ${alert.severity} ${
                  alert.resolved ? 'resolved' : ''
                }`}
              >
                <div className="alert-left">
                  <Icon size={18} className="alert-icon" />
                  <div>
                    <h3 className="alert-title">{alert.title}</h3>
                    <p className="alert-msg">{alert.message}</p>
                    <span className="alert-time">{alert.timestamp}</span>
                  </div>
                </div>

                <div className="alert-actions">
                  {!alert.resolved && alert.suggestedAction && (
                    <button
                      type="button"
                      className="btn-apply-ai"
                      onClick={() => onApplyAlertFix(alert)}
                    >
                      {alert.suggestedAction}
                    </button>
                  )}
                  {!alert.resolved && (
                    <button
                      type="button"
                      className="icon-btn"
                      title="Acknowledge alert"
                      onClick={() => onResolveAlert(alert.id)}
                    >
                      <Check size={15} />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
