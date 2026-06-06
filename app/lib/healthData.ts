import { Region, RegionSeries, DataPoint, SignalKey } from './types';

const REGIONS: Region[] = ['National', 'NSW', 'VIC', 'QLD', 'WA', 'SA', 'NT'];

// Base "normal" levels per region (scaled for visual interest)
const BASE: Record<Region, Record<SignalKey, number>> = {
  National: { wastewater: 28, cases: 42, ed: 65, pbs: 18, symptom: 31 },
  NSW:      { wastewater: 31, cases: 48, ed: 72, pbs: 21, symptom: 34 },
  VIC:      { wastewater: 26, cases: 39, ed: 61, pbs: 17, symptom: 29 },
  QLD:      { wastewater: 29, cases: 44, ed: 68, pbs: 19, symptom: 33 },
  WA:       { wastewater: 22, cases: 31, ed: 52, pbs: 14, symptom: 24 },
  SA:       { wastewater: 24, cases: 34, ed: 55, pbs: 15, symptom: 26 },
  NT:       { wastewater: 19, cases: 22, ed: 41, pbs: 11, symptom: 21 },
};

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function addSeasonal(base: number, t: number, amplitude: number, phase = 0): number {
  // Rough 365-day cycle + smaller 7-day
  const dayOfYear = ((t / (1000 * 3600 * 24)) % 365);
  const seasonal = Math.sin((dayOfYear + phase) / 365 * Math.PI * 2) * amplitude;
  const weekly = Math.sin((dayOfYear * 7) / 365 * Math.PI * 2) * amplitude * 0.18;
  return base + seasonal + weekly;
}

function generateSeriesForRegion(region: Region, seedBase: number, injectAnomaly: boolean = false): DataPoint[] {
  const rnd = seededRandom(seedBase);
  const points: DataPoint[] = [];
  const base = BASE[region];
  const now = Date.now() - 1000 * 60 * 60 * 24 * 195; // ~6.5 months of daily data ending ~recent

  // Choose an "interesting" anomaly window for some regions
  const anomalyStartDay = region === 'National' ? 128 : 
                          region === 'NSW' ? 95 : 
                          region === 'VIC' ? 142 : 
                          region === 'QLD' ? 110 : 135;

  for (let i = 0; i < 182; i++) { // ~6 months daily
    const t = now + i * 1000 * 60 * 60 * 24;

    // Underlying slow trend + noise
    let ww = addSeasonal(base.wastewater, t, 7.5, region.charCodeAt(0)) + (rnd() - 0.5) * 4.5;
    let cs = addSeasonal(base.cases, t, 11, 22) + (rnd() - 0.5) * 7;
    let ed = addSeasonal(base.ed, t, 9, 45) + (rnd() - 0.5) * 6;
    let pb = addSeasonal(base.pbs, t, 3.2, 70) + (rnd() - 0.5) * 2.8;
    let sy = addSeasonal(base.symptom, t, 5, 15) + (rnd() - 0.5) * 4.2;

    // Gentle upward drift over the period (endemic + slow growth)
    const drift = (i / 182) * 3.5;
    ww += drift * 0.7;
    cs += drift * 1.1;
    ed += drift * 0.9;

    // Inject realistic early-warning anomalies for demo drama
    if (injectAnomaly) {
      const d = i - anomalyStartDay;
      if (d >= 0 && d < 28) {
        // Early regime shift in wastewater ~3 weeks before clinical rise
        if (d < 19) {
          ww += 11 + Math.sin(d / 5) * 4.5 + (rnd() - 0.5) * 2.5; // sharp wastewater lift
          sy += 2.5 + (rnd() - 0.5) * 3;
        }
        if (d > 11 && d < 26) {
          // Clinical signals start rising later (classic lag)
          cs += Math.max(0, (d - 11) * 1.65);
          ed += Math.max(0, (d - 13) * 1.1);
        }
        if (d > 18) {
          // Accelerated phase
          ww += (d - 16) * 1.6;
          cs += (d - 17) * 2.8;
          ed += (d - 18) * 1.9;
        }
      }

      // A second smaller divergence event (PBS vs ED counter move) for some regions
      if (region === 'VIC' || region === 'QLD') {
        if (d > 55 && d < 68) {
          pb += 6.5;           // unusual prescribing spike
          ed -= 2.8;           // ED not reflecting yet (counter-flow)
          ww += 3.2;
        }
      }
    }

    // Occasional noise burst (realistic reporting artefacts)
    if (rnd() < 0.018) {
      ww += (rnd() - 0.5) * 14;
    }

    points.push({
      t,
      wastewater: Math.max(6, parseFloat(ww.toFixed(1))),
      cases: Math.max(4, parseFloat(cs.toFixed(1))),
      ed: Math.max(18, parseFloat(ed.toFixed(1))),
      pbs: Math.max(5, parseFloat(pb.toFixed(1))),
      symptom: Math.max(7, parseFloat(sy.toFixed(1))),
    });
  }

  return points;
}

export function generateSampleHealthData(): RegionSeries[] {
  return REGIONS.map((region, idx) => {
    // Inject clear early signals in 4 of the series for the demo to be impressive
    const shouldInject = ['National', 'NSW', 'VIC', 'QLD'].includes(region);
    return {
      region,
      points: generateSeriesForRegion(region, 42000 + idx * 137, shouldInject),
    };
  });
}

// Helper to get time range across all
export function getGlobalTimeRange(series: RegionSeries[]): [number, number] {
  let min = Infinity, max = -Infinity;
  series.forEach(s => s.points.forEach(p => {
    if (p.t < min) min = p.t;
    if (p.t > max) max = p.t;
  }));
  return [min, max];
}

export function filterSeriesToWindow(series: RegionSeries[], start: number, end: number): RegionSeries[] {
  return series.map(s => ({
    region: s.region,
    points: s.points.filter(p => p.t >= start && p.t <= end),
  }));
}

// Simple CSV export helper (for user to download a template)
export function generateSampleCSV(series: RegionSeries[]): string {
  const headers = ['date', 'region', 'wastewater', 'cases', 'ed_presentations', 'pbs_dispensing', 'symptom_reports'];
  const rows: string[] = [headers.join(',')];

  series.forEach(s => {
    s.points.forEach(p => {
      const date = new Date(p.t).toISOString().slice(0, 10);
      rows.push([
        date,
        s.region,
        p.wastewater.toFixed(1),
        p.cases.toFixed(1),
        p.ed.toFixed(1),
        p.pbs.toFixed(1),
        p.symptom.toFixed(1),
      ].join(','));
    });
  });
  return rows.join('\n');
}

// Parse a user-uploaded CSV back into our internal shape (very tolerant)
export function parseHealthCSV(text: string): RegionSeries[] {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 3) throw new Error('CSV too short');

  const header = lines[0].toLowerCase().split(',').map(h => h.trim().replace(/^"|"$/g, ''));

  const idx = {
    date: header.findIndex(h => ['date', 'time', 'day', 'timestamp'].includes(h)),
    region: header.findIndex(h => ['region', 'site', 'state', 'location'].includes(h)),
    ww: header.findIndex(h => h.includes('waste') || h.includes('ww')),
    cases: header.findIndex(h => h.includes('case') || h.includes('notif')),
    ed: header.findIndex(h => h.includes('ed') || h.includes('emergency')),
    pbs: header.findIndex(h => h.includes('pbs') || h.includes('disp') || h.includes('script')),
    sym: header.findIndex(h => h.includes('symptom') || h.includes('111') || h.includes('healthdirect')),
  };

  if (idx.date === -1 || idx.region === -1) {
    throw new Error('CSV requires at minimum "date" and "region" columns');
  }

  const map = new Map<Region, DataPoint[]>();

  for (let i = 1; i < lines.length; i++) {
    const row = lines[i].split(',').map(v => v.trim().replace(/^"|"$/g, ''));
    const regRaw = row[idx.region] as Region;
    const region: Region = (['National','NSW','VIC','QLD','WA','SA','NT'] as const).includes(regRaw) ? regRaw : 'National';

    const dateStr = row[idx.date];
    const t = new Date(dateStr).getTime();
    if (isNaN(t)) continue;

    const getNum = (i: number, def: number) => {
      if (i === -1) return def;
      const v = parseFloat(row[i]);
      return isNaN(v) ? def : v;
    };

    const dp: DataPoint = {
      t,
      wastewater: getNum(idx.ww, 25),
      cases: getNum(idx.cases, 35),
      ed: getNum(idx.ed, 55),
      pbs: getNum(idx.pbs, 16),
      symptom: getNum(idx.sym, 27),
    };

    if (!map.has(region)) map.set(region, []);
    map.get(region)!.push(dp);
  }

  const out: RegionSeries[] = [];
  map.forEach((points, region) => {
    const sorted = points.sort((a, b) => a.t - b.t);
    if (sorted.length >= 5) {
      out.push({ region, points: sorted });
    }
  });

  // Ensure we have all regions or at least 3
  if (out.length === 0) throw new Error('No valid rows parsed');

  return out;
}
