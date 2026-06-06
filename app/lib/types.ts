export type Region = 
  | 'National' 
  | 'NSW' 
  | 'VIC' 
  | 'QLD' 
  | 'WA' 
  | 'SA' 
  | 'NT';

export type SignalKey = 
  | 'wastewater' 
  | 'cases' 
  | 'ed' 
  | 'pbs' 
  | 'symptom';

export interface DataPoint {
  t: number;           // unix ms (daily points)
  wastewater: number;  // normalized viral load index (e.g. 0-100+)
  cases: number;       // smoothed notifiable case counts (or rate)
  ed: number;          // ED presentations for relevant syndrome (index or count)
  pbs: number;         // PBS dispensing rate (antivirals / relevant scripts)
  symptom: number;     // citizen / healthdirect symptom reports index
}

export interface RegionSeries {
  region: Region;
  points: DataPoint[];
}

export type AnomalyType = 
  | 'REGIME_SHIFT' 
  | 'SIGNAL_DIVERGENCE' 
  | 'COUNTER_FLOW' 
  | 'SEASONAL_DEVIATION' 
  | 'ACCELERATING_SURGE';

export interface FeatureAttribution {
  feature: string;
  contribution: number; // 0-1
  description: string;
}

export interface DetectedEvent {
  id: string;
  region: Region;
  startTs: number;
  endTs: number;
  anomalyScore: number;   // 0-1
  types: AnomalyType[];
  attributions: FeatureAttribution[];
  summary: string;
  // which signals drove it most
  primarySignals: SignalKey[];
}

export interface HealthAnomaly {
  region: Region;
  anomalyScore: number;
  events: DetectedEvent[];
  regimePeriods: { startTs: number; endTs: number; level: 'baseline' | 'elevated' | 'transition' }[];
}

export interface DemoState {
  series: RegionSeries[];
  detected: HealthAnomaly[];
  selectedRegion: Region;
  enabledSignals: SignalKey[];
  timeWindow: [number, number];
  minScore: number;
}
