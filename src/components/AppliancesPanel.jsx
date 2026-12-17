import React, { useState } from 'react';
import {
  Wind,
  Car,
  Flame,
  Snowflake,
  Monitor,
  Tv,
  Waves,
  Lightbulb,
  Cpu,
  Power,
  Leaf,
  Plus,
  X,
} from 'lucide-react';
import { getApplianceDailyKwh } from '../data/energySimulation';

const ICON_MAP = {
  wind: Wind,
  car: Car,
  flame: Flame,
  snowflake: Snowflake,
  monitor: Monitor,
  tv: Tv,
  waves: Waves,
  lightbulb: Lightbulb,
  cpu: Cpu,
};

export default function AppliancesPanel({
  appliancesWithWatts,
  currencySymbol,
  effectiveRate,
  onTogglePower,
  onToggleEco,
  onAddAppliance,
  compact = false,
}) {
  const [filter, setFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [formState, setFormState] = useState({
    name: '',
    room: 'Smart Studio',
    category: 'Computing',
    ratedWatts: 450,
    dailyHours: 5,
  });

  const filtered = appliancesWithWatts.filter((item) =>
    filter === 'all' ? true : item.status === filter
  );

  const displayed = compact ? filtered.slice(0, 6) : filtered;

  const handleCreate = (e) => {
    e.preventDefault();
    if (!formState.name.trim()) return;
    const rated = Math.max(20, Number(formState.ratedWatts) || 200);
    onAddAppliance({
      id: `custom-${Date.now()}`,
      name: formState.name.trim(),
      room: formState.room.trim() || 'General',
      category: formState.category,
      icon: 'cpu',
      ratedWatts: rated,
      ecoWatts: Math.round(rated * 0.6),
      standbyWatts: Math.max(5, Math.round(rated * 0.04)),
      status: 'active',
      dailyHours: Math.max(0.5, Number(formState.dailyHours) || 4),
      ecoSavingsPct: 40,
    });
    setFormState({
      name: '',
      room: 'Smart Studio',
      category: 'Computing',
      ratedWatts: 450,
      dailyHours: 5,
    });
    setShowAddModal(false);
  };

  return (
    <section className="panel-card">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">
            <Cpu size={18} />
            Smart Appliance Telemetry
          </h2>
          <p className="panel-subtitle">
            Monitor live wattage, eliminate standby drain, and toggle AI Eco modes
          </p>
        </div>

        <button
          type="button"
          className="control-pill primary"
          onClick={() => setShowAddModal(true)}
        >
          <Plus size={15} />
          Add Appliance
        </button>
      </div>

      <div className="appliance-toolbar">
        <div className="filter-pills">
          {['all', 'active', 'eco', 'standby', 'off'].map((status) => (
            <button
              key={status}
              type="button"
              className={`filter-pill ${filter === status ? 'active' : ''}`}
              onClick={() => setFilter(status)}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="appliances-grid">
        {displayed.map((device) => {
          const IconComponent = ICON_MAP[device.icon] || Cpu;
          const dailyKwh = getApplianceDailyKwh(device);
          const dailyCost = dailyKwh * effectiveRate;

          return (
            <article
              key={device.id}
              className={`appliance-card ${device.status}`}
            >
              <div className="appliance-head">
                <div className="appliance-identity">
                  <div className="appliance-icon-box">
                    <IconComponent size={18} />
                  </div>
                  <div>
                    <h3 className="appliance-name">{device.name}</h3>
                    <div className="appliance-room">
                      {device.room} · {device.category}
                    </div>
                  </div>
                </div>

                <span className={`status-badge ${device.status}`}>
                  {device.status}
                </span>
              </div>

              <div className="appliance-metrics">
                <div className="appliance-metric">
                  <span>Live Draw</span>
                  <strong>{device.liveWatts} W</strong>
                </div>
                <div className="appliance-metric">
                  <span>Daily Est.</span>
                  <strong>{dailyKwh.toFixed(1)} kWh</strong>
                </div>
                <div className="appliance-metric">
                  <span>Daily Cost</span>
                  <strong>
                    {currencySymbol}
                    {dailyCost.toFixed(2)}
                  </strong>
                </div>
              </div>

              <div className="appliance-actions">
                <button
                  type="button"
                  className={`btn-mini ${device.status !== 'off' ? 'power-on' : ''}`}
                  onClick={() => onTogglePower(device.id)}
                >
                  <Power size={14} />
                  {device.status === 'off' ? 'Turn On' : 'Power Off'}
                </button>
                <button
                  type="button"
                  className={`btn-mini ${device.status === 'eco' ? 'eco-active' : ''}`}
                  onClick={() => onToggleEco(device.id)}
                >
                  <Leaf size={14} />
                  {device.status === 'eco' ? 'Eco Active' : 'Eco Mode'}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {showAddModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <form className="modal-card" onSubmit={handleCreate}>
            <div className="modal-header">
              <h3>Connect Smart Appliance</h3>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowAddModal(false)}
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>

            <div className="input-group">
              <label htmlFor="app-name">Appliance Name</label>
              <input
                id="app-name"
                className="input-field"
                type="text"
                placeholder="e.g. Air Purifier Pro"
                value={formState.name}
                onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                required
              />
            </div>

            <div className="cost-grid">
              <div className="input-group">
                <label htmlFor="app-room">Zone / Room</label>
                <input
                  id="app-room"
                  className="input-field"
                  type="text"
                  value={formState.room}
                  onChange={(e) => setFormState({ ...formState, room: e.target.value })}
                />
              </div>

              <div className="input-group">
                <label htmlFor="app-cat">Category</label>
                <select
                  id="app-cat"
                  className="input-field"
                  value={formState.category}
                  onChange={(e) =>
                    setFormState({ ...formState, category: e.target.value })
                  }
                >
                  <option value="Climate">Climate</option>
                  <option value="Computing">Computing</option>
                  <option value="Kitchen">Kitchen</option>
                  <option value="Mobility">Mobility</option>
                  <option value="Lighting">Lighting</option>
                  <option value="Utility">Utility</option>
                </select>
              </div>
            </div>

            <div className="cost-grid">
              <div className="input-group">
                <label htmlFor="app-watts">Rated Power (W)</label>
                <input
                  id="app-watts"
                  className="input-field"
                  type="number"
                  min="20"
                  max="7500"
                  value={formState.ratedWatts}
                  onChange={(e) =>
                    setFormState({ ...formState, ratedWatts: e.target.value })
                  }
                />
              </div>

              <div className="input-group">
                <label htmlFor="app-hours">Daily Runtime (hrs)</label>
                <input
                  id="app-hours"
                  className="input-field"
                  type="number"
                  min="0.5"
                  max="24"
                  step="0.5"
                  value={formState.dailyHours}
                  onChange={(e) =>
                    setFormState({ ...formState, dailyHours: e.target.value })
                  }
                />
              </div>
            </div>

            <button type="submit" className="btn-apply-ai" style={{ justifyContent: 'center', padding: '10px' }}>
              <Plus size={16} />
              Add to Live Grid Monitor
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
