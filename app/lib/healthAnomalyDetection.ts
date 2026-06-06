import { RegionSeries, DataPoint, SignalKey, DetectedEvent, HealthAnomaly, AnomalyType, FeatureAttribution, Region } from './types';

const SIGNAL_LABELS: Record<SignalKey, string> = {
  wastewater: 'Wastewater viral load',
  cases: 'Notifiable cases',
  ed: 'ED presentations',
  pbs: 'PBS dispensing',
  symptom: 'Symptom reports',
};

function mean(arr: number[]): number {
  return arr.reduce((a, b) => a + b, 0) / Math.max(1, arr.length);
}

function std(arr: number[], m?: number): number {
  const mu = m ?? mean(arr);
  const v = arr.reduce((s, x) => s + Math.pow(x - mu, 2), 0) / Math.max(1, arr.length - 1);
  return Math.sqrt(v);
}

function slope(points: DataPoint[], key: SignalKey, startIdx: number, endIdx: number): number {
  const slice = points.slice(Math.max(0, startIdx), Math.min(points.length, endIdx + 1));
  if (slice.length < 3) return 0;
  // simple linear regression slope (per day)
  let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0, n = slice.length;
  slice.forEach((p, i) => {
    const x = i;
    const y = (p as any)[key] as number;
    sumX += x; sumY += y; sumXY += x * y; sumX2 += x * x;
  });
  const denom = n * sumX2 - sumX * sumX;
  if (Math.abs(denom) < 1e-6) return 0;
  return (n * sumXY - sumX * sumY) / denom;
}

function detectChangepoint(points: DataPoint[], key: SignalKey): { idx: number; strength: number } | null {
  if (points.length < 20) return null;
  let best: { idx: number; strength: number } | null = null;
  const win = 12;

  for (let i = win; i < points.length - win; i++) {
    const left = points.slice(i - win, i).map(p => (p as any)[key] as number);
    const right = points.slice(i, i + win).map(p => (p as any)[key] as number);
    const mL = mean(left), mR = mean(right);
    const sL = std(left, mL) || 1;
    const strength = Math.abs(mR - mL) / (sL + 0.8);
    if (!best || strength > best.strength) best = { idx: i, strength };
  }
  if (best && best.strength > 1.9) return best;
  return null;
}

// Compute a divergence score between two signals over a window
function signalDivergence(a: number[], b: number[]): number {
  if (a.length < 5) return 0;
  const ma = mean(a), mb = mean(b);
  const sa = std(a, ma) || 1;
  const sb = std(b, mb) || 1;
  // normalized difference of recent trend vs earlier
  const n = a.length;
  const recentA = mean(a.slice(Math.floor(n * 0.6)));
  const recentB = mean(b.slice(Math.floor(n * 0.6)));
  const earlyA = mean(a.slice(0, Math.floor(n * 0.4)));
  const earlyB = mean(b.slice(0, Math.floor(n * 0.4)));
  const trendA = (recentA - earlyA) / sa;
  const trendB = (recentB - earlyB) / sb;
  return Math.abs(trendA - trendB);
}

export function runHealthAnomalyDetection(series: RegionSeries[]): HealthAnomaly[] {
  return series.map((s): HealthAnomaly => {
    const pts = s.points;
    if (pts.length < 14) {
      return { region: s.region, anomalyScore: 0.08, events: [], regimePeriods: [] };
    }

    const events: DetectedEvent[] = [];
    let maxScore = 0.06;

    const ww = pts.map(p => p.wastewater);
    const cs = pts.map(p => p.cases);
    const ed = pts.map(p => p.ed);
    const pb = pts.map(p => p.pbs);

    // 1. Wastewater regime shift / changepoint (primary early indicator)
    const cpWW = detectChangepoint(pts, 'wastewater');
    if (cpWW) {
      const startIdx = Math.max(0, cpWW.idx - 6);
      const endIdx = Math.min(pts.length - 1, cpWW.idx + 14);
      const sc = Math.min(0.94, 0.42 + cpWW.strength * 0.11);

      const attrs: FeatureAttribution[] = [
        { feature: 'Wastewater slope change', contribution: 0.51, description: `Rapid rise in viral load (${slope(pts, 'wastewater', cpWW.idx - 5, cpWW.idx + 8).toFixed(1)} units/day)` },
        { feature: 'Regime deviation from baseline', contribution: 0.29, description: 'New elevated state inconsistent with prior 8-week distribution' },
      ];

      // Check for lag vs cases (classic early warning)
      const div = signalDivergence(ww.slice(startIdx, endIdx + 1), cs.slice(startIdx, endIdx + 1));
      if (div > 1.1) {
        attrs.push({ feature: 'Wastewater–cases divergence', contribution: 0.20, description: 'Wastewater accelerated ahead of clinical notifications' });
      }

      events.push({
        id: `${s.region}-regime-${cpWW.idx}`,
        region: s.region,
        startTs: pts[startIdx].t,
        endTs: pts[endIdx].t,
        anomalyScore: parseFloat(sc.toFixed(2)),
        types: ['REGIME_SHIFT'],
        attributions: attrs.sort((a, b) => b.contribution - a.contribution),
        summary: 'Early regime shift detected in wastewater viral concentrations',
        primarySignals: ['wastewater'],
      });
      maxScore = Math.max(maxScore, sc);
    }

    // 2. Cross-signal divergence (wastewater vs clinical)
    const recentWindow = Math.min(32, Math.floor(pts.length * 0.28));
    const divWC = signalDivergence(ww.slice(-recentWindow), cs.slice(-recentWindow));
    const divWE = signalDivergence(ww.slice(-recentWindow), ed.slice(-recentWindow));

    if (divWC > 1.35 || divWE > 1.45) {
      const sc = Math.min(0.88, 0.34 + Math.max(divWC, divWE) * 0.18);
      const startIdx = pts.length - recentWindow;
      events.push({
        id: `${s.region}-div-${startIdx}`,
        region: s.region,
        startTs: pts[startIdx].t,
        endTs: pts[pts.length - 1].t,
        anomalyScore: parseFloat(sc.toFixed(2)),
        types: ['SIGNAL_DIVERGENCE'],
        attributions: [
          { feature: 'Multi-signal divergence', contribution: 0.47, description: 'Wastewater trend decoupling from case / ED reports' },
          { feature: 'Lead-lag inconsistency', contribution: 0.33, description: 'One channel moving significantly faster than others' },
        ],
        summary: 'Unusual divergence between wastewater and clinical / syndromic channels',
        primarySignals: ['wastewater', 'cases'],
      });
      maxScore = Math.max(maxScore, sc);
    }

    // 3. Counter-flow (e.g. PBS up while ED flat or down)
    const pbsSlope = slope(pts, 'pbs', pts.length - 22, pts.length - 1);
    const edSlope = slope(pts, 'ed', pts.length - 22, pts.length - 1);
    if (pbsSlope > 0.18 && edSlope < 0.05) {
      const sc = 0.61;
      const startIdx = Math.max(0, pts.length - 26);
      events.push({
        id: `${s.region}-counter-${startIdx}`,
        region: s.region,
        startTs: pts[startIdx].t,
        endTs: pts[pts.length - 1].t,
        anomalyScore: sc,
        types: ['COUNTER_FLOW'],
        attributions: [
          { feature: 'PBS vs ED counter movement', contribution: 0.58, description: 'Prescription dispensing rising while ED presentations flat or declining' },
          { feature: 'Prescribing acceleration', contribution: 0.27, description: `PBS slope +${pbsSlope.toFixed(1)} against background` },
        ],
        summary: 'Counter-flow between pharmaceutical and emergency care indicators',
        primarySignals: ['pbs', 'ed'],
      });
      maxScore = Math.max(maxScore, sc);
    }

    // 4. Accelerating surge (second derivative style)
    const recentWW = ww.slice(-18);
    const s1 = slope(pts, 'wastewater', pts.length - 18, pts.length - 9);
    const s2 = slope(pts, 'wastewater', pts.length - 9, pts.length - 1);
    if (s2 > s1 * 1.7 && s2 > 0.9) {
      const sc = Math.min(0.91, 0.47 + (s2 - s1) * 0.09);
      const startIdx = pts.length - 20;
      events.push({
        id: `${s.region}-accel-${startIdx}`,
        region: s.region,
        startTs: pts[startIdx].t,
        endTs: pts[pts.length - 1].t,
        anomalyScore: parseFloat(sc.toFixed(2)),
        types: ['ACCELERATING_SURGE'],
        attributions: [
          { feature: 'Accelerating rate-of-change', contribution: 0.62, description: `Wastewater velocity increasing (${s2.toFixed(1)} vs prior ${s1.toFixed(1)})` },
          { feature: 'Break from recent trend', contribution: 0.25, description: 'Current slope significantly exceeds 3-week average' },
        ],
        summary: 'Accelerating growth phase detected — faster than recent wave dynamics',
        primarySignals: ['wastewater'],
      });
      maxScore = Math.max(maxScore, sc);
    }

    // 5. Seasonal / baseline deviation (simple z on residuals)
    const wwMean = mean(ww.slice(0, Math.floor(ww.length * 0.6)));
    const wwSd = std(ww.slice(0, Math.floor(ww.length * 0.6)), wwMean) || 5;
    const recentMean = mean(ww.slice(-14));
    const z = (recentMean - wwMean) / wwSd;
    if (z > 2.35) {
      const sc = Math.min(0.79, 0.29 + (z - 2.0) * 0.13);
      const startIdx = pts.length - 16;
      events.push({
        id: `${s.region}-seasonal-${startIdx}`,
        region: s.region,
        startTs: pts[startIdx].t,
        endTs: pts[pts.length - 1].t,
        anomalyScore: parseFloat(sc.toFixed(2)),
        types: ['SEASONAL_DEVIATION'],
        attributions: [
          { feature: 'Baseline deviation (z-score)', contribution: 0.54, description: `Current level ${z.toFixed(1)} SD above historical window mean` },
          { feature: 'Phase misalignment', contribution: 0.21, description: 'Pattern inconsistent with expected seasonal profile' },
        ],
        summary: 'Significant deviation from expected seasonal / endemic baseline',
        primarySignals: ['wastewater', 'cases'],
      });
      maxScore = Math.max(maxScore, sc);
    }

    // Build simple regime periods (very lightweight)
    const regimePeriods: HealthAnomaly['regimePeriods'] = [];
    let inElev = false;
    let elevStart = 0;
    const wwRecentMean = mean(ww.slice(-12));
    const wwGlobal = mean(ww);

    pts.forEach((p, i) => {
      const elevated = p.wastewater > wwGlobal * 1.22 || (i > pts.length - 12 && p.wastewater > wwRecentMean * 0.92);
      if (elevated && !inElev) {
        inElev = true;
        elevStart = i;
      }
      if (!elevated && inElev && i - elevStart > 4) {
        regimePeriods.push({
          startTs: pts[elevStart].t,
          endTs: pts[i - 1].t,
          level: 'elevated',
        });
        inElev = false;
      }
    });
    if (inElev) {
      regimePeriods.push({ startTs: pts[elevStart].t, endTs: pts[pts.length - 1].t, level: 'elevated' });
    }

    // Final score for the region = max over events (or small baseline)
    const anomalyScore = events.length ? Math.max(...events.map(e => e.anomalyScore)) : 0.09;

    return {
      region: s.region,
      anomalyScore: parseFloat(Math.min(0.97, Math.max(0.05, anomalyScore)).toFixed(2)),
      events: events.sort((a, b) => b.anomalyScore - a.anomalyScore),
      regimePeriods,
    };
  });
}

// Convenience: get current visible points for a region + window
export function getRegionPoints(series: RegionSeries[], region: Region, start: number, end: number): DataPoint[] {
  const s = series.find(r => r.region === region);
  if (!s) return [];
  return s.points.filter(p => p.t >= start && p.t <= end);
}
