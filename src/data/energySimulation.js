export const CURRENCIES = {
  USD: { symbol: '$', defaultRate: 0.16, defaultBudget: 180, label: 'USD ($/kWh)' },
  INR: { symbol: '₹', defaultRate: 7.5, defaultBudget: 4500, label: 'INR (₹/kWh)' },
  EUR: { symbol: '€', defaultRate: 0.28, defaultBudget: 210, label: 'EUR (€/kWh)' },
};

export const SCENARIOS = {
  normal: {
    label: 'Balanced Daytime',
    multiplier: 1.0,
    solarOffsetKw: 1.15,
    voltageBase: 230.4,
    tariffTier: 'Standard',
    peakMultiplier: 1.0,
  },
  peak: {
    label: 'Peak Evening (TOU)',
    multiplier: 1.24,
    solarOffsetKw: 0.12,
    voltageBase: 226.8,
    tariffTier: 'Peak 1.45×',
    peakMultiplier: 1.45,
  },
  night: {
    label: 'Off-Peak Night Eco',
    multiplier: 0.72,
    solarOffsetKw: 0.0,
    voltageBase: 232.1,
    tariffTier: 'Off-Peak 0.75×',
    peakMultiplier: 0.75,
  },
  surge: {
    label: 'High Grid Surge',
    multiplier: 1.42,
    solarOffsetKw: 0.4,
    voltageBase: 219.5,
    tariffTier: 'Critical Peak 1.65×',
    peakMultiplier: 1.65,
  },
};

export const INITIAL_APPLIANCES = [
  {
    id: 'hvac-1',
    name: 'Central HVAC & Cooling',
    room: 'Living Zone',
    category: 'Climate',
    icon: 'wind',
    ratedWatts: 2450,
    ecoWatts: 1480,
    standbyWatts: 28,
    status: 'active',
    dailyHours: 7.5,
    ecoSavingsPct: 40,
  },
  {
    id: 'ev-1',
    name: 'EV Wallbox Charger',
    room: 'Garage Bay',
    category: 'Mobility',
    icon: 'car',
    ratedWatts: 3600,
    ecoWatts: 1850,
    standbyWatts: 12,
    status: 'active',
    dailyHours: 2.8,
    ecoSavingsPct: 49,
  },
  {
    id: 'heater-1',
    name: 'Smart Water Heater',
    room: 'Utility Room',
    category: 'Thermal',
    icon: 'flame',
    ratedWatts: 1800,
    ecoWatts: 1050,
    standbyWatts: 45,
    status: 'active',
    dailyHours: 3.2,
    ecoSavingsPct: 42,
  },
  {
    id: 'fridge-1',
    name: 'Inverter Refrigerator',
    room: 'Kitchen',
    category: 'Kitchen',
    icon: 'snowflake',
    ratedWatts: 240,
    ecoWatts: 165,
    standbyWatts: 15,
    status: 'eco',
    dailyHours: 24,
    ecoSavingsPct: 31,
  },
  {
    id: 'work-1',
    name: 'AI Workstation & Displays',
    room: 'Home Office',
    category: 'Computing',
    icon: 'monitor',
    ratedWatts: 480,
    ecoWatts: 270,
    standbyWatts: 38,
    status: 'active',
    dailyHours: 8.5,
    ecoSavingsPct: 44,
  },
  {
    id: 'media-1',
    name: 'OLED TV & AVR Console',
    room: 'Media Lounge',
    category: 'Entertainment',
    icon: 'tv',
    ratedWatts: 320,
    ecoWatts: 190,
    standbyWatts: 64,
    status: 'standby',
    dailyHours: 4.0,
    ecoSavingsPct: 41,
  },
  {
    id: 'washer-1',
    name: 'Heat-Pump Washer/Dryer',
    room: 'Laundry',
    category: 'Utility',
    icon: 'waves',
    ratedWatts: 1150,
    ecoWatts: 720,
    standbyWatts: 10,
    status: 'off',
    dailyHours: 1.5,
    ecoSavingsPct: 37,
  },
  {
    id: 'lights-1',
    name: 'Smart LED & Perimeter',
    room: 'Whole Home',
    category: 'Lighting',
    icon: 'lightbulb',
    ratedWatts: 210,
    ecoWatts: 95,
    standbyWatts: 6,
    status: 'eco',
    dailyHours: 6.5,
    ecoSavingsPct: 55,
  },
];

export const INITIAL_ALERTS = [
  {
    id: 'al-1',
    severity: 'critical',
    title: 'Peak Demand Threshold Exceeded',
    message:
      'Combined EV Wallbox + Central HVAC load pushed net draw above 5.8 kW during high-tariff window.',
    timestamp: 'Just now',
    applianceId: 'ev-1',
    suggestedAction: 'Switch EV Charger to Eco',
    resolved: false,
  },
  {
    id: 'al-2',
    severity: 'warning',
    title: 'Vampire Standby Power Detected',
    message:
      'OLED TV & AVR Console is drawing 64 W continuously in standby mode (1.54 kWh/day wasted).',
    timestamp: '6 mins ago',
    applianceId: 'media-1',
    suggestedAction: 'Power Off Standby',
    resolved: false,
  },
  {
    id: 'al-3',
    severity: 'warning',
    title: 'HVAC Compressor Duty Cycle High',
    message:
      'Living Zone thermal delta suggests switching Central HVAC to Eco +2°C smart setpoint.',
    timestamp: '18 mins ago',
    applianceId: 'hvac-1',
    suggestedAction: 'Enable HVAC Eco Mode',
    resolved: false,
  },
  {
    id: 'al-4',
    severity: 'info',
    title: 'Solar Surplus Forecasting Active',
    message:
      'AI model predicts optimal rooftop generation window between 11:00 and 15:30 for thermal storage.',
    timestamp: '42 mins ago',
    applianceId: null,
    suggestedAction: null,
    resolved: false,
  },
];

export function getApplianceWatts(appliance, scenarioMultiplier = 1.0, jitter = 0) {
  if (appliance.status === 'off') return 0;
  if (appliance.status === 'standby') return Math.round(appliance.standbyWatts);
  const base = appliance.status === 'eco' ? appliance.ecoWatts : appliance.ratedWatts;
  return Math.max(5, Math.round(base * scenarioMultiplier + jitter));
}

export function getApplianceDailyKwh(appliance) {
  if (appliance.status === 'off') return 0;
  if (appliance.status === 'standby') {
    return (appliance.standbyWatts * 24) / 1000;
  }
  const watts = appliance.status === 'eco' ? appliance.ecoWatts : appliance.ratedWatts;
  return (watts * appliance.dailyHours) / 1000;
}

export function buildHourlySeries(currentTotalKw, solarKw) {
  const hours = [
    '00:00', '02:00', '04:00', '06:00', '08:00', '10:00',
    '12:00', '14:00', '16:00', '18:00', '20:00', '22:00',
  ];
  const loadFactors = [0.38, 0.34, 0.31, 0.48, 0.72, 0.81, 0.86, 0.79, 0.91, 1.04, 0.96, 0.62];
  const baselineFactors = [0.46, 0.42, 0.39, 0.58, 0.85, 0.95, 1.02, 0.98, 1.12, 1.24, 1.14, 0.78];

  const anchor = Math.max(1.8, currentTotalKw);
  return hours.map((label, idx) => {
    const consumption = Number((anchor * loadFactors[idx]).toFixed(2));
    const unoptimized = Number((anchor * baselineFactors[idx]).toFixed(2));
    const solar =
      idx >= 3 && idx <= 8
        ? Number((solarKw * Math.sin(((idx - 3) / 5) * Math.PI) * 1.35 + 0.15).toFixed(2))
        : 0;
    return {
      label,
      consumption,
      unoptimized,
      solar,
    };
  });
}

export function buildWeeklySeries(dailyKwh) {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const factors = [0.94, 1.02, 0.89, 0.97, 1.08, 1.18, 1.0];
  return days.map((label, idx) => {
    const consumption = Number((dailyKwh * factors[idx]).toFixed(1));
    const unoptimized = Number((consumption * 1.26).toFixed(1));
    const solar = Number((consumption * 0.24).toFixed(1));
    return { label, consumption, unoptimized, solar };
  });
}

export function buildMonthlySeries(dailyKwh) {
  const weeks = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
  const factors = [7.1, 6.8, 7.4, 6.6];
  return weeks.map((label, idx) => {
    const consumption = Number((dailyKwh * factors[idx]).toFixed(1));
    const unoptimized = Number((consumption * 1.28).toFixed(1));
    const solar = Number((consumption * 0.26).toFixed(1));
    return { label, consumption, unoptimized, solar };
  });
}

export function computeAiSuggestions(appliances, ratePerKwh, peakMultiplier) {
  const effectiveRate = ratePerKwh * peakMultiplier;
  const items = [];

  const ev = appliances.find((a) => a.id === 'ev-1');
  if (ev) {
    const kwhSaved = ((ev.ratedWatts - ev.ecoWatts) * ev.dailyHours) / 1000;
    items.push({
      id: 'ai-ev',
      priority: 'high',
      confidence: '97%',
      title: 'Shift EV Charging to Eco & Off-Peak Window',
      description:
        'Throttle EV Wallbox from 3.6 kW to 1.85 kW smart trickle and align charging with low-tariff overnight hours.',
      applianceId: 'ev-1',
      targetStatus: 'eco',
      kwhSavedDaily: Number(kwhSaved.toFixed(2)),
      monthlySavings: Number((kwhSaved * 30 * effectiveRate).toFixed(2)),
      co2KgMonthly: Number((kwhSaved * 30 * 0.42).toFixed(1)),
      applied: ev.status === 'eco' || ev.status === 'off',
    });
  }

  const hvac = appliances.find((a) => a.id === 'hvac-1');
  if (hvac) {
    const kwhSaved = ((hvac.ratedWatts - hvac.ecoWatts) * hvac.dailyHours) / 1000;
    items.push({
      id: 'ai-hvac',
      priority: 'high',
      confidence: '95%',
      title: 'Enable AI Adaptive HVAC Eco Setpoint',
      description:
        'Raise cooling setpoint by 1.8°C using occupancy telemetry to cut compressor runtime by 40% without comfort loss.',
      applianceId: 'hvac-1',
      targetStatus: 'eco',
      kwhSavedDaily: Number(kwhSaved.toFixed(2)),
      monthlySavings: Number((kwhSaved * 30 * effectiveRate).toFixed(2)),
      co2KgMonthly: Number((kwhSaved * 30 * 0.42).toFixed(1)),
      applied: hvac.status === 'eco' || hvac.status === 'off',
    });
  }

  const heater = appliances.find((a) => a.id === 'heater-1');
  if (heater) {
    const kwhSaved = ((heater.ratedWatts - heater.ecoWatts) * heater.dailyHours) / 1000;
    items.push({
      id: 'ai-heater',
      priority: 'medium',
      confidence: '92%',
      title: 'Optimize Thermal Water Heater Schedule',
      description:
        'Switch Smart Water Heater to Eco pre-heat cycles during midday solar peak instead of continuous reheating.',
      applianceId: 'heater-1',
      targetStatus: 'eco',
      kwhSavedDaily: Number(kwhSaved.toFixed(2)),
      monthlySavings: Number((kwhSaved * 30 * effectiveRate).toFixed(2)),
      co2KgMonthly: Number((kwhSaved * 30 * 0.42).toFixed(1)),
      applied: heater.status === 'eco' || heater.status === 'off',
    });
  }

  const media = appliances.find((a) => a.id === 'media-1');
  if (media) {
    const kwhSaved = (media.standbyWatts * 24) / 1000;
    items.push({
      id: 'ai-media',
      priority: 'medium',
      confidence: '99%',
      title: 'Eliminate Phantom Standby Load in Media Lounge',
      description:
        'Smart plug cutoff detects idle OLED TV & AVR Console drawing 64 W continuously; power down completely.',
      applianceId: 'media-1',
      targetStatus: 'off',
      kwhSavedDaily: Number(kwhSaved.toFixed(2)),
      monthlySavings: Number((kwhSaved * 30 * effectiveRate).toFixed(2)),
      co2KgMonthly: Number((kwhSaved * 30 * 0.42).toFixed(1)),
      applied: media.status === 'off',
    });
  }

  const office = appliances.find((a) => a.id === 'work-1');
  if (office) {
    const kwhSaved = ((office.ratedWatts - office.ecoWatts) * office.dailyHours) / 1000;
    items.push({
      id: 'ai-office',
      priority: 'medium',
      confidence: '90%',
      title: 'Apply Dynamic Display & GPU Power Cap',
      description:
        'Auto-dim dual monitors and enable balanced power profile during non-compute intervals.',
      applianceId: 'work-1',
      targetStatus: 'eco',
      kwhSavedDaily: Number(kwhSaved.toFixed(2)),
      monthlySavings: Number((kwhSaved * 30 * effectiveRate).toFixed(2)),
      co2KgMonthly: Number((kwhSaved * 30 * 0.42).toFixed(1)),
      applied: office.status === 'eco' || office.status === 'off',
    });
  }

  return items;
}
