'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  ReferenceArea, Brush 
} from 'recharts';
import { Play, Pause, RotateCcw, Download, Upload, AlertTriangle, Target, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

import { Region, RegionSeries, SignalKey, DetectedEvent, DataPoint } from '../lib/types';
import { generateSampleHealthData, getGlobalTimeRange, filterSeriesToWindow, generateSampleCSV, parseHealthCSV } from '../lib/healthData';
import { runHealthAnomalyDetection } from '../lib/healthAnomalyDetection';
import { formatShortDate, scoreToLabel, scoreToColor, signalColor, signalLabel, downloadJSON, downloadCSV, downloadText } from '../lib/utils';

const REGIONS: Region[] = ['National', 'NSW', 'VIC', 'QLD', 'WA', 'SA', 'NT'];
const ALL_SIGNALS: SignalKey[] = ['wastewater', 'cases', 'ed', 'pbs', 'symptom'];

const SIGNAL_LABELS: Record<SignalKey, string> = {
  wastewater: 'Wastewater',
  cases: 'Notifiable Cases',
  ed: 'ED Presentations',
  pbs: 'PBS Dispensing',
  symptom: 'Symptom Reports',
};

const SCENARIOS = [
  { id: 'regime', label: 'Early Wastewater Regime Shift', region: 'National' as Region, desc: 'WW rises 3 weeks ahead of clinical signals' },
  { id: 'divergence', label: 'Signal Divergence (NSW)', region: 'NSW' as Region, desc: 'Wastewater decoupling from cases/ED' },
  { id: 'counter', label: 'Counter-flow PBS vs ED (VIC)', region: 'VIC' as Region, desc: 'Prescribing surge without ED rise' },
  { id: 'accel', label: 'Accelerating Surge (QLD)', region: 'QLD' as Region, desc: 'Rate-of-change break in viral load' },
];

export default function InteractiveDemo() {
  // Core state
  const [baseSeries, setBaseSeries] = useState<RegionSeries[]>(() => generateSampleHealthData());
  const [detected, setDetected] = useState(() => runHealthAnomalyDetection(generateSampleHealthData()));

  const [selectedRegion, setSelectedRegion] = useState<Region>('National');
  const [enabledSignals, setEnabledSignals] = useState<SignalKey[]>([...ALL_SIGNALS]);
  const [minScore, setMinScore] = useState(0.35);
  const [timeRange, setTimeRange] = useState<[number, number]>(() => getGlobalTimeRange(baseSeries));
  const [currentWindow, setCurrentWindow] = useState<[number, number]>(() => getGlobalTimeRange(baseSeries));

  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playSpeed, setPlaySpeed] = useState(1);

  // Re-run detection when base data changes
  const currentDetectedForRegion = useMemo(() => {
    const d = detected.find(x => x.region === selectedRegion);
    return d || { region: selectedRegion, anomalyScore: 0.1, events: [], regimePeriods: [] };
  }, [detected, selectedRegion]);

  const visibleEvents = useMemo(() => {
    return currentDetectedForRegion.events
      .filter(e => e.anomalyScore >= minScore)
      .sort((a, b) => b.anomalyScore - a.anomalyScore);
  }, [currentDetectedForRegion, minScore]);

  const selectedEvent = useMemo(() => 
    visibleEvents.find(e => e.id === selectedEventId) || visibleEvents[0] || null
  , [visibleEvents, selectedEventId]);

  // Windowed + filtered data for chart
  const windowedPoints: DataPoint[] = useMemo(() => {
    const s = baseSeries.find(r => r.region === selectedRegion);
    if (!s) return [];
    return s.points.filter(p => p.t >= currentWindow[0] && p.t <= currentWindow[1]);
  }, [baseSeries, selectedRegion, currentWindow]);

  // Chart data shape for Recharts
  const chartData = useMemo(() => {
    return windowedPoints.map(p => ({
      date: p.t,
      dateLabel: formatShortDate(p.t),
      wastewater: p.wastewater,
      cases: p.cases,
      ed: p.ed,
      pbs: p.pbs,
      symptom: p.symptom,
    }));
  }, [windowedPoints]);

  // Regime shading intervals (clipped to current window)
  const visibleRegimes = useMemo(() => {
    return (currentDetectedForRegion.regimePeriods || []).filter(r => 
      r.endTs >= currentWindow[0] && r.startTs <= currentWindow[1]
    );
  }, [currentDetectedForRegion, currentWindow]);

  // Time controls
  const [globalStart, globalEnd] = timeRange;
  const totalDuration = globalEnd - globalStart;
  const windowDuration = currentWindow[1] - currentWindow[0];
  const windowProgress = ((currentWindow[0] - globalStart) / totalDuration) * 100;

  // Playback
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentWindow(([start, end]) => {
          const step = (totalDuration * 0.009) * playSpeed;
          let newStart = start + step;
          let newEnd = end + step;
          if (newEnd > globalEnd) {
            newEnd = globalEnd;
            newStart = Math.max(globalStart, newEnd - windowDuration);
            setIsPlaying(false);
          }
          return [newStart, newEnd];
        });
      }, 95);
    }
    return () => { if (interval) clearInterval(interval); };
  }, [isPlaying, playSpeed, totalDuration, globalStart, globalEnd, windowDuration]);

  function resetTime() {
    setCurrentWindow(timeRange);
    setIsPlaying(false);
  }

  function togglePlay() {
    if (currentWindow[1] >= globalEnd - 1000 * 60 * 60 * 20) {
      setCurrentWindow([globalStart, globalStart + windowDuration]);
    }
    setIsPlaying(!isPlaying);
  }

  function scrubTo(percent: number) {
    const newStart = globalStart + (totalDuration * percent) / 100;
    const newEnd = Math.min(globalEnd, newStart + windowDuration);
    setCurrentWindow([newStart, newEnd]);
    setIsPlaying(false);
  }

  // Region + signal controls
  function selectRegion(r: Region) {
    setSelectedRegion(r);
    setSelectedEventId(null);
    // Auto-adjust window slightly toward interesting zone if present
    const det = detected.find(d => d.region === r);
    if (det && det.events.length) {
      const ev = det.events[0];
      const mid = (ev.startTs + ev.endTs) / 2;
      const half = windowDuration * 0.45;
      const ns = Math.max(globalStart, mid - half);
      setCurrentWindow([ns, Math.min(globalEnd, ns + windowDuration)]);
    }
  }

  function toggleSignal(sig: SignalKey) {
    setEnabledSignals(prev =>
      prev.includes(sig) ? prev.filter(s => s !== sig) : [...prev, sig]
    );
  }

  function runDetection() {
    const fresh = runHealthAnomalyDetection(baseSeries);
    setDetected(fresh);
    setSelectedEventId(null);
    toast.success('Regime detection complete', {
      description: `${fresh.filter(d => d.anomalyScore > 0.35).length} regions show significant signals`,
    });
  }

  // Scenario loaders
  function loadScenario(sc: typeof SCENARIOS[0]) {
    selectRegion(sc.region);
    const det = detected.find(d => d.region === sc.region);
    if (det && det.events.length) {
      const best = det.events[0];
      setSelectedEventId(best.id);
      const mid = (best.startTs + best.endTs) / 2;
      const half = windowDuration * 0.42;
      const ns = Math.max(globalStart, mid - half);
      setCurrentWindow([ns, Math.min(globalEnd, ns + windowDuration)]);
    }
    toast.success(sc.label, { description: sc.desc });
  }

  function resetDemo() {
    const fresh = generateSampleHealthData();
    const freshDet = runHealthAnomalyDetection(fresh);
    setBaseSeries(fresh);
    setDetected(freshDet);
    const tr = getGlobalTimeRange(fresh);
    setTimeRange(tr);
    setCurrentWindow(tr);
    setSelectedRegion('National');
    setEnabledSignals([...ALL_SIGNALS]);
    setMinScore(0.35);
    setSelectedEventId(null);
    setIsPlaying(false);
    toast('Demo reset to original public-style dataset');
  }

  // Data actions
  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseHealthCSV(text);
      if (parsed.length === 0) throw new Error('No valid rows');

      const newDet = runHealthAnomalyDetection(parsed);
      const tr = getGlobalTimeRange(parsed);

      setBaseSeries(parsed);
      setDetected(newDet);
      setTimeRange(tr);
      setCurrentWindow(tr);
      setSelectedRegion(parsed[0].region);
      setSelectedEventId(null);
      setIsPlaying(false);

      toast.success(`Loaded ${parsed.length} regional series`, {
        description: `${newDet.filter(d => d.anomalyScore > 0.35).length} regions flagged`,
      });
    } catch (err: any) {
      toast.error('Failed to parse CSV', { description: err?.message || 'Check column headers (date, region, wastewater, cases...)' });
    }
    e.target.value = '';
  }

  function handleExportData() {
    const csv = generateSampleCSV(baseSeries);
    downloadCSV(csv, 'wastewater-syndromic-sample.csv');
    toast.success('Dataset exported');
  }

  function handleExportReport() {
    const report = {
      generated: new Date().toISOString(),
      focusRegion: selectedRegion,
      summary: {
        regionsAnalysed: baseSeries.length,
        flaggedRegions: detected.filter(d => d.anomalyScore > 0.35).length,
        highConfidence: detected.filter(d => d.anomalyScore > 0.72).length,
      },
      events: visibleEvents.map(e => ({
        region: e.region,
        score: e.anomalyScore,
        types: e.types,
        summary: e.summary,
        topFeatures: e.attributions.slice(0, 2),
      })),
    };
    downloadJSON(report, `health-regime-report-${selectedRegion.toLowerCase()}.json`);
    toast.success('Anomaly report exported');
  }

  function handleDownloadTechnicalBrief() {
    const brief = `Sovereign Wastewater & Syndromic Surveillance — PoC Technical Brief
Generated: ${new Date().toISOString()}

Core Method
- Streaming multi-channel health event processing
- Unsupervised regime detection (lightweight changepoint + cross-signal divergence)
- Behavioural classifiers adapted from market microstructure (rate-of-change, counter-flow, baseline deviation)
- Fully explainable outputs with feature attribution

Key Analogies from Quantitative Finance
- Regime shifts in disease signals ≈ Volatility / structural break detection
- Wastewater lead vs clinical lag ≈ Lead-lag and order-flow imbalance
- Multi-channel fusion (WW + ED + PBS) ≈ Multi-venue surveillance
- Background noise suppression ≈ HFT microstructure filters

Data
Publicly available / aggregated releases from the National Wastewater Surveillance Program and NNDSS (synthetic but realistic distribution for this demo).

Deployment Notes
- 100% client-side for this PoC (Python/FastAPI + React stack for production)
- Suitable for sovereign hosting on GovAI or agency infrastructure
- No external data exfiltration

Contact for production discussion: Australian Centre for Disease Control stakeholders.
`;
    downloadText(brief, 'Sovereign-Wastewater-Regime-PoC-Brief.txt');
  }

  const currentAnomalyScore = currentDetectedForRegion.anomalyScore;

  return (
    <div className="space-y-4">
      {/* Top bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Target className="w-4 h-4 text-[#14b8a6]" />
            LIVE DEMO — Client-side Regime Detection
          </div>
          <div className="text-xs px-2.5 py-0.5 rounded bg-[#16243a] text-[#94a3b8] border border-[#1e334f]">
            {selectedRegion} • Score {(currentAnomalyScore * 100).toFixed(0)} • {visibleEvents.length} events
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button onClick={runDetection} className="btn btn-sm btn-secondary flex items-center gap-1.5">
            <RefreshCw className="w-3.5 h-3.5" /> Re-run Detection
          </button>
          <button onClick={resetDemo} className="btn btn-sm btn-secondary flex items-center gap-1.5">
            <RotateCcw className="w-3.5 h-3.5" /> Reset Sample
          </button>
          <label className="btn btn-sm btn-secondary flex items-center gap-1.5 cursor-pointer">
            <Upload className="w-3.5 h-3.5" /> Upload CSV
            <input type="file" accept=".csv,.txt" onChange={handleUpload} className="hidden" />
          </label>
          <button onClick={handleExportData} className="btn btn-sm btn-secondary flex items-center gap-1.5">
            <Download className="w-3.5 h-3.5" /> Export Data
          </button>
          <button onClick={handleExportReport} className="btn btn-sm btn-primary flex items-center gap-1.5">
            <Download className="w-3.5 h-3.5" /> Export Report
          </button>
        </div>
      </div>

      {/* Quick scenarios */}
      <div className="flex flex-wrap gap-2">
        {SCENARIOS.map((sc) => (
          <button
            key={sc.id}
            onClick={() => loadScenario(sc)}
            className="btn btn-sm btn-ghost border border-[#1e334f] hover:border-[#14b8a6]/60 text-xs"
          >
            {sc.label}
          </button>
        ))}
        <button onClick={() => { setSelectedEventId(null); resetTime(); }} className="btn btn-sm btn-ghost text-xs">
          Clear Focus
        </button>
      </div>

      {/* Region + signal controls */}
      <div className="card p-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <div>
            <div className="text-xs uppercase tracking-widest text-[#64748b] mb-1.5">FOCUS REGION / SENTINEL</div>
            <div className="flex flex-wrap gap-1.5">
              {REGIONS.map(r => (
                <button
                  key={r}
                  onClick={() => selectRegion(r)}
                  className={`px-3 py-1 rounded-full text-sm border transition ${selectedRegion === r ? 'bg-[#14b8a6] text-[#0b1320] border-[#14b8a6]' : 'border-[#1e334f] hover:border-[#14b8a6]/50'}`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 min-w-[220px]">
            <div className="text-xs uppercase tracking-widest text-[#64748b] mb-1.5">SIGNALS</div>
            <div className="flex flex-wrap gap-1.5">
              {ALL_SIGNALS.map(sig => {
                const active = enabledSignals.includes(sig);
                return (
                  <button
                    key={sig}
                    onClick={() => toggleSignal(sig)}
                    className={`tag px-2.5 py-px text-xs cursor-pointer ${active ? '' : 'opacity-40 line-through'}`}
                    style={{ borderColor: active ? signalColor(sig) : undefined, color: active ? signalColor(sig) : undefined }}
                  >
                    {SIGNAL_LABELS[sig]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="w-56">
            <div className="flex justify-between text-xs mb-1.5">
              <div>Min. Anomaly Score</div>
              <div className="font-mono text-[#14b8a6]">{minScore.toFixed(2)}</div>
            </div>
            <input
              type="range"
              min={0.1}
              max={0.85}
              step={0.01}
              value={minScore}
              onChange={(e) => setMinScore(parseFloat(e.target.value))}
              className="slider w-full"
            />
          </div>
        </div>
      </div>

      {/* Main chart + time controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8">
          <div className="card p-3">
            <div className="flex items-center justify-between px-1 pb-2 text-xs text-[#94a3b8]">
              <div>MULTI-SIGNAL TIME SERIES — {selectedRegion}</div>
              <div className="font-mono">{formatShortDate(currentWindow[0])} → {formatShortDate(currentWindow[1])}</div>
            </div>

            <div style={{ height: 368 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 10, right: 12, left: -4, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="2 2" stroke="#1e334f" />
                  <XAxis 
                    dataKey="date" 
                    tickFormatter={(v) => formatShortDate(v as number)} 
                    stroke="#64748b" 
                    tick={{ fontSize: 11 }}
                  />
                  <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
                  <Tooltip 
                    labelFormatter={(v) => formatShortDate(v as number)}
                    contentStyle={{ background: '#16243a', border: '1px solid #1e334f' }}
                  />

                  {/* Regime shading */}
                  {visibleRegimes.map((r, i) => (
                    <ReferenceArea 
                      key={i}
                      x1={r.startTs} 
                      x2={r.endTs} 
                      fill="#14b8a6" 
                      fillOpacity={0.08} 
                      stroke="none" 
                    />
                  ))}

                  {enabledSignals.includes('wastewater') && (
                    <Line type="natural" dataKey="wastewater" stroke="#14b8a6" strokeWidth={2.5} dot={false} name="Wastewater" />
                  )}
                  {enabledSignals.includes('cases') && (
                    <Line type="natural" dataKey="cases" stroke="#3b82f6" strokeWidth={2} dot={false} name="Cases" />
                  )}
                  {enabledSignals.includes('ed') && (
                    <Line type="natural" dataKey="ed" stroke="#8b5cf6" strokeWidth={2} dot={false} name="ED" />
                  )}
                  {enabledSignals.includes('pbs') && (
                    <Line type="natural" dataKey="pbs" stroke="#f59e0b" strokeWidth={1.8} dot={false} name="PBS" />
                  )}
                  {enabledSignals.includes('symptom') && (
                    <Line type="natural" dataKey="symptom" stroke="#ec4899" strokeWidth={1.8} dot={false} name="Symptoms" />
                  )}

                  <Brush 
                    dataKey="date" 
                    height={22} 
                    stroke="#14b8a6" 
                    travellerWidth={8}
                    onChange={(e: any) => {
                      if (e && e.startIndex != null && e.endIndex != null) {
                        const start = chartData[e.startIndex]?.date;
                        const end = chartData[e.endIndex]?.date;
                        if (start && end) setCurrentWindow([start, end]);
                      }
                    }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Time scrubber */}
            <div className="mt-3 px-1">
              <div className="flex items-center gap-3 text-xs text-[#94a3b8] mb-1.5">
                <button onClick={togglePlay} className="btn btn-primary h-8 w-8 p-0 flex items-center justify-center rounded-full" aria-label={isPlaying ? 'Pause' : 'Play'}>
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                </button>
                <button onClick={resetTime} className="btn btn-secondary h-8 px-3 text-xs">RESET</button>

                <div className="flex-1">
                  <div 
                    className="scrubber" 
                    onClick={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const pct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
                      scrubTo(pct);
                    }}
                  >
                    <div className="track" style={{ width: `${Math.min(100, Math.max(0, windowProgress))}%` }} />
                    <div className="scrubber-handle" style={{ left: `${Math.min(100, Math.max(0, windowProgress))}%` }} />
                  </div>
                </div>

                <div className="flex items-center gap-1 text-xs text-[#94a3b8]">
                  <span>Speed</span>
                  <select value={playSpeed} onChange={(e) => setPlaySpeed(parseFloat(e.target.value))} className="select h-7 py-0 text-xs w-14">
                    <option value={0.6}>0.6×</option>
                    <option value={1}>1×</option>
                    <option value={1.9}>1.9×</option>
                    <option value={3.2}>3.2×</option>
                  </select>
                </div>
              </div>
              <div className="text-[10px] text-[#64748b]">
                Drag the scrubber or use play to simulate streaming surveillance data. All detection is client-side.
              </div>
            </div>
          </div>
        </div>

        {/* Right column: Events + Explainability */}
        <div className="lg:col-span-4 space-y-4">
          {/* Detected events */}
          <div className="card p-4 flex flex-col h-[232px]">
            <div className="font-semibold mb-2 text-sm flex items-center justify-between">
              <span className="flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-[#f59e0b]" /> DETECTED EVENTS</span>
              <span className="text-[#94a3b8] font-mono text-xs">{visibleEvents.length}</span>
            </div>
            <div className="overflow-auto flex-1 scroll-thin space-y-1.5 pr-1 -mr-1">
              {visibleEvents.length === 0 && (
                <div className="text-xs text-[#64748b] py-3">No events above current threshold in this window.</div>
              )}
              {visibleEvents.map((ev) => {
                const isSel = selectedEventId === ev.id || (!selectedEventId && visibleEvents[0]?.id === ev.id);
                return (
                  <button
                    key={ev.id}
                    onClick={() => {
                      setSelectedEventId(ev.id);
                      // Focus window on the event
                      const mid = (ev.startTs + ev.endTs) / 2;
                      const half = windowDuration * 0.38;
                      const ns = Math.max(globalStart, mid - half);
                      setCurrentWindow([ns, Math.min(globalEnd, ns + windowDuration)]);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg border transition flex flex-col gap-0.5 ${isSel ? 'border-[#14b8a6] bg-[#111c2e]' : 'border-[#1e334f] hover:bg-[#111c2e]'}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="text-sm font-medium truncate pr-2">{ev.summary}</div>
                      <div className="font-mono text-xs tabular-nums" style={{ color: scoreToColor(ev.anomalyScore) }}>
                        {(ev.anomalyScore * 100).toFixed(0)}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-[#94a3b8]">
                      <span>{formatShortDate(ev.startTs)}</span>
                      <span>•</span>
                      <span className={`badge badge-${ev.anomalyScore > 0.72 ? 'high' : ev.anomalyScore > 0.42 ? 'medium' : 'low'}`}>
                        {scoreToLabel(ev.anomalyScore)}
                      </span>
                      <span className="text-[#64748b]">{ev.types.join(', ').replace(/_/g, ' ')}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Explainability */}
          <div className="card p-4 min-h-[238px]">
            <div className="font-semibold mb-2.5 text-sm flex items-center gap-2">
              EXPLAINABILITY
            </div>
            <AnimatePresence mode="wait">
              {!selectedEvent ? (
                <div className="text-[#64748b] text-sm py-5">
                  Select a detected event (or click one of the quick scenarios above) to see contributing factors and attribution.
                </div>
              ) : (
                <motion.div initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
                  <div>
                    <div className="flex items-baseline gap-2">
                      <div className="text-2xl font-semibold tracking-tighter" style={{ color: scoreToColor(selectedEvent.anomalyScore) }}>
                        {(selectedEvent.anomalyScore * 100).toFixed(0)}%
                      </div>
                      <div className="text-sm text-[#94a3b8]">{selectedEvent.region}</div>
                    </div>
                    <div className="text-xs text-[#64748b] mt-0.5">{formatShortDate(selectedEvent.startTs)} — {formatShortDate(selectedEvent.endTs)}</div>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {selectedEvent.types.map((t, i) => (
                      <span key={i} className={`tag tag-${t.includes('REGIME') ? 'regime' : t.includes('DIVERG') ? 'divergence' : t.includes('COUNTER') ? 'surge' : 'seasonal'}`}>
                        {t.replace(/_/g, ' ')}
                      </span>
                    ))}
                  </div>

                  <div>
                    <div className="text-xs uppercase tracking-widest text-[#64748b] mb-1.5">CONTRIBUTING FACTORS</div>
                    <div className="space-y-2.5">
                      {selectedEvent.attributions.map((attr, idx) => (
                        <div key={idx}>
                          <div className="flex justify-between text-xs mb-0.5">
                            <div>{attr.feature}</div>
                            <div className="font-mono text-[#14b8a6]">{(attr.contribution * 100).toFixed(0)}%</div>
                          </div>
                          <div className="feature-bar">
                            <div style={{ width: `${attr.contribution * 100}%` }} />
                          </div>
                          <div className="text-[11px] text-[#94a3b8] mt-0.5 leading-snug">{attr.description}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-1 text-xs text-[#64748b]">
                    {selectedEvent.summary}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-[10px] text-[#64748b] px-1">
        <div>
          All regime detection, changepoint analysis, and feature attribution run entirely in your browser. No data leaves the page.
        </div>
        <button 
          onClick={handleDownloadTechnicalBrief}
          className="text-[#14b8a6] hover:text-[#5eead4] underline"
        >
          Download PoC Technical Brief
        </button>
      </div>
    </div>
  );
}
