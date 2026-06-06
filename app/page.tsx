'use client';

import React from 'react';
import { 
  Shield, Target, AlertTriangle, Users, Download, TrendingUp, Lock, Award, Activity 
} from 'lucide-react';
import EfficacyReport from './components/EfficacyReport';
import InteractiveDemo from './components/InteractiveDemo';
import { motion } from 'framer-motion';

export default function SovereignWastewaterDemo() {
  const scrollToDemo = () => {
    const el = document.getElementById('demo');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-[#0b1320] text-white selection:bg-[#14b8a6] selection:text-[#0b1320]">
      {/* Top Nav */}
      <nav className="sticky top-0 z-50 border-b border-[#1e334f] bg-[#0b1320]/95 backdrop-blur supports-[backdrop-filter]:bg-[#0b1320]/80">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-[#14b8a6] flex items-center justify-center">
              <Shield className="w-4.5 h-4.5 text-[#0b1320]" />
            </div>
            <div>
              <div className="font-semibold tracking-[-0.3px] text-lg">SOVEREIGN SURVEILLANCE</div>
              <div className="text-[10px] text-[#64748b] -mt-1">WASTEWATER &amp; SYNDROMIC</div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <a href="#challenge" className="px-3 py-1.5 text-[#94a3b8] hover:text-white transition">Challenge</a>
            <a href="#solution" className="px-3 py-1.5 text-[#94a3b8] hover:text-white transition">Solution</a>
            <a href="#demo" className="px-3 py-1.5 text-[#94a3b8] hover:text-white transition">Demo</a>
            <a href="#efficacy" className="px-3 py-1.5 text-[#94a3b8] hover:text-white transition">Efficacy</a>
            <a href="#architecture" className="px-3 py-1.5 text-[#94a3b8] hover:text-white transition">Architecture</a>
            <a href="#impact" className="px-3 py-1.5 text-[#94a3b8] hover:text-white transition">Impact</a>
            <button 
              onClick={scrollToDemo}
              className="ml-3 btn btn-primary text-sm h-9 px-5"
            >
              Explore Demo
            </button>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <header className="relative border-b border-[#1e334f] overflow-hidden">
        <div className="max-w-5xl mx-auto px-6 pt-20 pb-16 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#16243a] border border-[#1e334f] text-xs tracking-[1px] mb-6">
            AUSTRALIAN SOVEREIGN CAPABILITY • SUPPORTING THE NEW CDC
          </div>

          <h1 className="text-5xl md:text-[62px] leading-[1.02] font-semibold tracking-[-2.6px] mb-6">
            Early Detection of Outbreaks.<br />AI-Powered Regime Detection for<br />Australia’s Wastewater &amp; Syndromic Surveillance.
          </h1>

          <p className="max-w-2xl mx-auto text-xl text-[#94a3b8] mb-10">
            Applying proven high-frequency trading anomaly methods to public health data for faster pandemic preparedness and response.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button onClick={scrollToDemo} className="btn btn-primary h-12 px-8 text-base">
              Explore the Interactive Demo
            </button>
            <button 
              onClick={() => scrollToSection('solution')} 
              className="btn btn-secondary h-12 px-8 text-base"
            >
              See the Quant Finance Transfer
            </button>
            <button 
              onClick={() => {
                const el = document.getElementById('brief');
                el?.scrollIntoView({ behavior: 'smooth' });
              }} 
              className="btn btn-ghost h-12 px-6 text-base"
            >
              Download PoC Technical Brief
            </button>
          </div>

          <div className="mt-12 flex justify-center">
            <div className="text-xs text-[#64748b] flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-[#22c55e] animate-pulse" />
              DEMO USES REALISTIC SYNTHETIC DATA MODELLED ON PUBLIC RELEASES • ALL PROCESSING CLIENT-SIDE
            </div>
          </div>
        </div>

        {/* Subtle hero signal hint */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[820px] h-[140px] opacity-25 pointer-events-none">
          <div className="w-full h-full bg-[radial-gradient(#1e334f_0.7px,transparent_1px)] bg-[length:3px_3px]" />
        </div>
      </header>

      {/* TRUST BAR */}
      <div className="border-b border-[#1e334f] py-3">
        <div className="max-w-5xl mx-auto px-6 flex flex-wrap justify-center gap-x-9 gap-y-1 text-xs text-[#64748b] tracking-wide">
          <div>AUSTRALIAN CENTRE FOR DISEASE CONTROL</div>
          <div>COMMUNICABLE DISEASES NETWORK AUSTRALIA</div>
          <div>DEPARTMENT OF HEALTH, DISABILITY AND AGEING</div>
          <div>STATE &amp; TERRITORY CHIEF HEALTH OFFICERS</div>
          <div>NATIONAL WASTEWATER SURVEILLANCE PROGRAM</div>
        </div>
      </div>

      {/* THE CHALLENGE */}
      <section id="challenge" className="max-w-5xl mx-auto px-6 pt-16 pb-12">
        <div className="grid md:grid-cols-12 gap-x-12">
          <div className="md:col-span-5">
            <div className="uppercase text-xs tracking-[2px] text-[#14b8a6] mb-3">THE PROBLEM</div>
            <h2 className="section-title">Post-COVID, Australia needs world-class early warning systems for disease threats.</h2>
          </div>
          <div className="md:col-span-7 mt-6 md:mt-2 text-lg text-[#cbd5e1] space-y-5">
            <p>
              Noisy, multi-channel public health signals — wastewater viral loads, notifiable disease reports, prescription dispensing, 
              emergency department presentations, ambulance data, and citizen symptom reports — contain critical early indicators of 
              emerging outbreaks and regime shifts.
            </p>
            <p>
              Distinguishing normal seasonal and endemic patterns from genuine anomalies in near real time remains extremely difficult.
              The new National Wastewater Surveillance Program (launched 2026) and the brand-new standalone Australian Centre for Disease 
              Control require advanced analytics to demonstrate immediate capability uplift.
            </p>
            <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3 text-base">
              <div className="flex gap-3"><AlertTriangle className="mt-1 w-5 h-5 text-[#f59e0b] shrink-0" /> Emerging outbreaks masked by seasonal noise</div>
              <div className="flex gap-3"><AlertTriangle className="mt-1 w-5 h-5 text-[#f59e0b] shrink-0" /> Lag between wastewater signals and clinical confirmation</div>
              <div className="flex gap-3"><AlertTriangle className="mt-1 w-5 h-5 text-[#f59e0b] shrink-0" /> Difficulty fusing multi-source indicators at scale</div>
              <div className="flex gap-3"><AlertTriangle className="mt-1 w-5 h-5 text-[#f59e0b] shrink-0" /> Need for explainable, sovereign, auditable alerts</div>
            </div>
          </div>
        </div>
      </section>

      {/* OUR SOLUTION */}
      <section id="solution" className="bg-[#111c2e] border-y border-[#1e334f] py-16">
        <div className="max-w-5xl mx-auto px-6">
          <div className="max-w-3xl">
            <div className="uppercase text-xs tracking-[2px] text-[#14b8a6] mb-3">THE TRANSFER</div>
            <h2 className="section-title mb-4">Anomaly Detection IP — Built for Financial Markets, Reapplied to Public Health.</h2>
            <p className="text-lg text-[#94a3b8]">
              Core capabilities originally developed to surface manipulation, spoofing, and structural breaks in high-frequency financial markets 
              have been successfully transferred to multi-channel public health data streams for sovereign early-warning capability.
            </p>
          </div>

          <div className="mt-10 grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { title: "Regime Shifts", desc: "Early detection of new elevated baselines in wastewater and syndromic signals — directly analogous to volatility regime detection in markets", icon: Activity },
              { title: "Signal Divergence", desc: "Wastewater rising while clinical indicators lag (or vice-versa) — transferred from lead-lag and order-flow imbalance surveillance", icon: TrendingUp },
              { title: "Counter-Flow & Surges", desc: "Unusual prescription or ED patterns inconsistent with other channels — adapted from spoofing and quote-stuffing pattern recognition", icon: Target },
              { title: "Multi-Channel Fusion", desc: "Joint analysis across wastewater + ED + prescriptions + citizen reports — equivalent to multi-venue market surveillance", icon: Users },
            ].map((item, i) => (
              <div key={i} className="card p-6 card-hover">
                <item.icon className="w-5 h-5 text-[#14b8a6] mb-4" />
                <div className="font-semibold mb-1.5">{item.title}</div>
                <div className="text-sm text-[#94a3b8]">{item.desc}</div>
              </div>
            ))}
          </div>

          <div className="mt-8 text-sm text-[#94a3b8]">
            The core IP is highly portable — from tick-level financial bars to daily and weekly public health streams. 
            All outputs are fully explainable with per-alert feature attribution and historical comparators, essential for CDC and CHO confidence.
          </div>
        </div>
      </section>

      {/* DATA SOURCES */}
      <section className="max-w-5xl mx-auto px-6 py-16">
        <div className="grid md:grid-cols-12 gap-x-12">
          <div className="md:col-span-5">
            <div className="uppercase text-xs tracking-[2px] text-[#14b8a6] mb-3">DATA</div>
            <h2 className="section-title">Built exclusively on public, aggregated Australian health data.</h2>
          </div>
          <div className="md:col-span-7 mt-6 md:mt-1">
            <div className="space-y-5 text-[#cbd5e1]">
              <div>
                <div className="font-semibold text-white">Primary Sources</div>
                <div className="text-sm mt-1">
                  National Wastewater Surveillance Program public dashboard and sentinel-site data releases.<br />
                  National Notifiable Diseases Surveillance System (NNDSS) public visualisation tool and downloadable datasets.<br />
                  Aggregated PBS prescription dispensing summaries, ED presentation data, and ambulance dispatch indicators (public reports).
                </div>
              </div>

              <div className="text-sm">
                <strong>Access:</strong> Australian Centre for Disease Control (cdc.gov.au), NNDSS public data portal, and regular open releases from the National Wastewater Surveillance Program. 
                All data used in this demo is either public or synthetic but statistically faithful to public releases — ideal for rapid, no-approval proof-of-concept work.
              </div>

              <div className="pt-1">
                <a 
                  href="https://www.cdc.gov.au" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="btn btn-sm btn-secondary inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" /> Visit Australian CDC Surveillance Dashboards
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE DEMO — THE STAR */}
      <section id="demo" className="border-y border-[#1e334f] bg-[#0b1424] py-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-end justify-between mb-6">
            <div>
              <div className="uppercase tracking-[2px] text-xs text-[#14b8a6]">INTERACTIVE DEMONSTRATION</div>
              <h2 className="section-title mt-1">Multi-signal regime detection on Australian public-health-style data streams.</h2>
            </div>
            <div className="hidden md:block text-right text-sm text-[#64748b] max-w-[280px]">
              Toggle regions and signals • scrub time • run detection • inspect explainable alerts. Everything runs locally.
            </div>
          </div>

          <InteractiveDemo />
        </div>
      </section>

      {/* EFFICACY REPORT */}
      <section id="efficacy" className="bg-[#0b1320]">
        <EfficacyReport />
      </section>

      {/* KEY ANOMALY EXAMPLES */}
      <section className="max-w-5xl mx-auto px-6 py-16">
        <div className="text-center mb-9">
          <div className="uppercase text-xs tracking-[2px] text-[#14b8a6]">ANOMALY REFERENCE</div>
          <h3 className="section-title mt-1">Patterns this system is designed to surface early</h3>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { title: "Early Regime Shift", desc: "Wastewater viral concentrations enter a new elevated state days to weeks before traditional case notifications rise.", tag: "REGIME_SHIFT" },
            { title: "Signal Divergence", desc: "Wastewater and clinical channels move in opposite directions or at materially different rates — a powerful leading indicator.", tag: "SIGNAL_DIVERGENCE" },
            { title: "Counter-Flow Surges", desc: "Unusual PBS dispensing or ED presentation spikes that are inconsistent with other syndromic channels in the same region.", tag: "COUNTER_FLOW" },
            { title: "Accelerating Growth", desc: "Rate-of-change in viral load or presentations significantly exceeds recent wave dynamics — early warning of exponential phase.", tag: "ACCELERATING_SURGE" },
            { title: "Seasonal Baseline Breaks", desc: "Current levels deviate sharply from expected seasonal/endemic profiles for the time of year and location.", tag: "SEASONAL_DEVIATION" },
          ].map((ex, idx) => (
            <div key={idx} className="card p-5 anomaly-card">
              <div className="tag mb-3">{ex.tag}</div>
              <div className="font-semibold mb-1.5">{ex.title}</div>
              <div className="text-sm text-[#94a3b8]">{ex.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* TECHNICAL ARCHITECTURE */}
      <section id="architecture" className="bg-[#111c2e] border-y border-[#1e334f] py-16">
        <div className="max-w-5xl mx-auto px-6">
          <div className="max-w-2xl">
            <div className="uppercase text-xs tracking-[2px] text-[#14b8a6] mb-2">TECHNICAL APPROACH</div>
            <h2 className="section-title">Streaming ingestion + unsupervised regime detection + behavioural classifiers.</h2>
          </div>

          <div className="mt-10 grid md:grid-cols-3 gap-5">
            {[
              { step: "01", title: "Ingestion & Normalisation", desc: "Multi-source public health events (wastewater, NNDSS, ED, PBS, symptom reports) ingested as time-series. Normalisation, deduplication, and regional alignment performed in a sovereign pipeline." },
              { step: "02", title: "Regime Detection", desc: "Lightweight changepoint analysis, rolling slope / acceleration statistics, and cross-signal divergence measures (inspired by UMAP + HDBSCAN manifold clustering) identify behavioural regimes across noisy channels." },
              { step: "03", title: "Behavioural Classifiers + Attribution", desc: "Rule + statistical overlays transferred from market microstructure: counter-flow detection, rate-of-change breaks, and baseline deviation scoring. Every alert carries ranked feature attributions." },
            ].map((item) => (
              <div key={item.step} className="card p-6">
                <div className="text-[#14b8a6] font-mono text-xs tracking-[3px] mb-3">{item.step}</div>
                <div className="font-semibold text-lg mb-2">{item.title}</div>
                <div className="text-[#94a3b8] text-sm leading-relaxed">{item.desc}</div>
              </div>
            ))}
          </div>

          <div className="mt-8 text-sm text-[#94a3b8]">
            Output is always <span className="text-white">explainable alerts with confidence scores and attribution</span>, never automated public health action. 
            Designed for integration into existing CDC and state surveillance platforms.
          </div>
        </div>
      </section>

      {/* POLICY & IMPACT */}
      <section id="impact" className="max-w-5xl mx-auto px-6 py-16">
        <div className="grid md:grid-cols-12 gap-x-12">
          <div className="md:col-span-5">
            <div className="uppercase text-xs tracking-[2px] text-[#14b8a6] mb-3">WHY IT MATTERS</div>
            <h2 className="section-title">Sovereign control. Explainable outputs. Rapid path to production.</h2>
          </div>
          <div className="md:col-span-7">
            <div className="space-y-6 text-[#cbd5e1]">
              <p>
                This capability directly supports the Australian Centre for Disease Control in its first year of operation, 
                the Communicable Diseases Network Australia, state and territory Chief Health Officers, and the Department of Health, 
                Disability and Ageing.
              </p>
              <ul className="space-y-3 text-sm">
                <li className="flex gap-3"><Lock className="mt-0.5 w-4 h-4 text-[#22c55e]" /> Fully locally hostable — data and models never leave Australian sovereign infrastructure.</li>
                <li className="flex gap-3"><Lock className="mt-0.5 w-4 h-4 text-[#22c55e]" /> Explainable AI outputs suitable for operational public health decision support and parliamentary scrutiny.</li>
                <li className="flex gap-3"><Lock className="mt-0.5 w-4 h-4 text-[#22c55e]" /> Dramatically lower cost and faster deployment than foreign commercial surveillance platforms.</li>
                <li className="flex gap-3"><Lock className="mt-0.5 w-4 h-4 text-[#22c55e]" /> Strong alignment with federal GovAI priorities and the CDC’s mandate for world-class surveillance.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* DIFFERENTIATION */}
      <section className="border-t border-[#1e334f] py-16 bg-[#0b1424]">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-10">
            <div className="uppercase tracking-[2px] text-xs text-[#14b8a6]">THE DIFFERENCE</div>
            <h3 className="section-title mt-2">Why this approach is uniquely powerful for the new Australian CDC.</h3>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {[
              { icon: Award, title: "Quant Finance Heritage", desc: "Battle-tested regime detection and outlier methods from high-frequency trading and market surveillance, not generic off-the-shelf ML." },
              { icon: Target, title: "Public Data → Fast PoC", desc: "4–12 week path to a working, explainable prototype using only open data from the National Wastewater Surveillance Program and NNDSS. No commercial feeds required." },
              { icon: Shield, title: "Sovereign by Design", desc: "Locally deployable on GovAI or agency infrastructure, full auditability of every score and attribution. Ready for classified or sensitive environments." },
            ].map((item, i) => (
              <div key={i} className="card p-6">
                <item.icon className="w-5 h-5 mb-4 text-[#14b8a6]" />
                <div className="font-semibold mb-2">{item.title}</div>
                <div className="text-sm text-[#94a3b8]">{item.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHITEPAPER / CONTACT CTA */}
      <section id="brief" className="max-w-3xl mx-auto px-6 py-16 text-center">
        <h2 className="text-3xl font-semibold tracking-tight mb-3">Ready to discuss a sovereign deployment for the CDC?</h2>
        <p className="text-[#94a3b8] mb-8 max-w-md mx-auto">
          This site demonstrates a production-grade proof of concept. The underlying techniques scale directly to full national wastewater and syndromic surveillance.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <a 
            href="https://www.cdc.gov.au" 
            target="_blank"
            className="btn btn-secondary"
          >
            Australian Centre for Disease Control
          </a>
          <button 
            onClick={() => {
              const briefText = `Sovereign Wastewater & Syndromic Surveillance PoC\n\nEarly Detection of Outbreaks using regime detection transferred from quantitative finance.\n\nSee the live interactive demo and source at this repository.\n\nKey contacts: Australian CDC, CDNA, state CHOs.\n\nThis is a demonstration using realistic synthetic data modelled on public Australian health surveillance characteristics.\nNot for operational use.`;
              const blob = new Blob([briefText], { type: 'text/plain' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'Sovereign-Wastewater-Regime-PoC-Brief.txt';
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              URL.revokeObjectURL(url);
            }}
            className="btn btn-primary"
          >
            Download PoC Technical Brief
          </button>
        </div>

        <div className="mt-12 text-xs text-[#64748b]">
          This is a demonstration using synthetic but realistic time-series modelled on public National Wastewater Surveillance Program and NNDSS characteristics.<br />
          Not for operational use. Designed to support stakeholder evaluation and technical discussion with the Australian Centre for Disease Control and partners.
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#1e334f] py-10 text-xs text-[#64748b]">
        <div className="max-w-5xl mx-auto px-6 flex flex-col md:flex-row gap-y-4 justify-between">
          <div>
            Sovereign Wastewater &amp; Syndromic Anomaly Detection Demo • Built for Australian public health emergency preparedness stakeholders
          </div>
          <div className="flex gap-x-6">
            <a href="https://www.cdc.gov.au" target="_blank" className="hover:text-white">Australian CDC</a>
            <a href="#demo" className="hover:text-white">Interactive Demo</a>
            <span>© {new Date().getFullYear()}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
