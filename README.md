# Sovereign Wastewater & Syndromic Surveillance Anomaly Detection

**Interactive demo website showcasing AI-powered regime detection and early outbreak warning using public Australian health surveillance data patterns.**

Built as a sovereign Australian capability demonstration for public health emergency preparedness — directly supporting the Australian Centre for Disease Control (CDC), Communicable Diseases Network Australia, and state/territory Chief Health Officers.

## Features

- Full interactive multi-signal dashboard (wastewater viral loads, notifiable cases, ED presentations, PBS dispensing, symptom reports)
- Client-side regime detection and anomaly engine (changepoint, cross-signal divergence, counter-flow, accelerating surges, seasonal baseline deviation)
- Time-scrubbing playback + live filtering by region and signal
- Detailed explainability panel with feature attribution for every flagged regime / event
- One-click scenario loaders for rapid stakeholder walkthroughs (early wastewater lead, divergence, counter-flow, acceleration)
- CSV upload / export for your own public-style data
- Exportable machine-readable anomaly reports
- Professional calm health-tech aesthetic (teal/emerald on deep navy) suitable for government and CDC audiences
- 100% client-side deterministic detection (no external services required)

## Tech Stack

- Next.js 16 (App Router) + TypeScript
- Tailwind + custom sovereign public-health design system
- Recharts for high-quality time-series visualisation
- Framer Motion + Sonner for polished UX
- 100% client-side deterministic detection (no external services required)

## Getting Started

```bash
npm install
npm run dev
```

Open http://localhost:3000 (dev server)

All anomaly detection, regime identification, and scoring runs entirely in the browser.

## Data & Ingestion

The demo starts with high-quality synthetic time series statistically faithful to public National Wastewater Surveillance Program and NNDSS releases.

Three ingestion methods supported:

1. **Built-in synthetic data** (starts automatically — high quality, offline)
2. **CSV upload** — use the "Upload CSV" button. Expected columns (tolerant): `date`, `region` (National/NSW/VIC/QLD/WA/SA/NT), `wastewater`, `cases`, `ed_presentations`, `pbs_dispensing`, `symptom_reports`
3. **Export your own** — the demo can export the current dataset as CSV for modification and re-upload.

Real public data sources (for production PoC work):
- Australian Centre for Disease Control surveillance publications and dashboards
- National Wastewater Surveillance Program sentinel site releases
- NNDSS public data portal

## Sovereign Positioning

- Fully locally hostable (static export or containerised)
- Demo performs zero exfiltration — all processing stays on-device
- Explainable outputs with per-alert feature attribution
- Extremely low barrier to PoC using only public/aggregated data
- Aligned with federal GovAI priorities and the new CDC mandate

## Disclaimer

This is a demonstration and technical evaluation tool only. Not intended for operational decision-making. Synthetic data is modelled on the statistical characteristics of publicly released aggregated surveillance data.

---

See [read.ME](./read.ME) for the original one-paragraph project summary.

## Hosting on Tailscale (alexs-g15)

From your `tailscale status`:

```
100.86.91.124   alexs-g15     alex@                      windows  active; direct 192.168.1.153:41641, tx 33612 rx 19636
```

This is the target Windows machine on the Tailnet.

### Access URLs (once the server is running on alexs-g15)

- `http://alexs-g15:3003`
- `http://100.86.91.124:3003`

After running `tailscale serve --bg 3003` on the Windows machine, also available at:

- `https://alexs-g15.<your-tailnet>.ts.net/`

### On Windows (alexs-g15) - PowerShell

Use the provided PowerShell script:

```powershell
# In the project directory
.\scripts\start-demo.ps1
```

Or manually:

```powershell
cd \path\to\Wastewater-Syndromic-Anomaly-Detection
npm run build
npm run start
```

Then in another PowerShell window (recommended):

```powershell
tailscale serve --bg 3003
```

### Persistence on Windows

- **Simple**: Leave the PowerShell window open, or use Windows Terminal with "Always on top".
- **Better**: Create a Task Scheduler task that runs the PowerShell script at logon (as your user, with "Run whether user is logged on or not" + highest privileges if needed for networking).
- **Service-style**: Use a tool like [WinSW](https://github.com/winsw/winsw) or NSSM to wrap `npm run start` as a Windows service.

Example basic Task Scheduler command (run as your user at logon):

```powershell
powershell.exe -ExecutionPolicy Bypass -File "C:\path\to\project\scripts\start-demo.ps1"
```

### Linux / WSL side (if developing here)

The Linux scripts and systemd unit are still present for if you ever want to host from a Linux machine on the same Tailnet:

- `./scripts/start-demo.sh`
- `systemd/sovereign-wastewater-demo.service` (user service)

### Files for hosting

- `scripts/start-demo.sh` (Linux)
- `scripts/start-demo.ps1` (Windows)
- `systemd/sovereign-wastewater-demo.service`

All processing stays client-side. The server just serves the static assets + initial HTML/JS.

### Notes

- Make sure the Windows machine has Node.js + npm installed and the project checked out (or synced from this workspace).
- The server must bind to `0.0.0.0` (Next.js `npm run start` does this by default).
- `tailscale serve --bg 3003` on the Windows side is the cleanest way to present it to stakeholders on the Tailnet.
