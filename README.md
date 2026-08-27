# BESS for Frequency Regulation — Simulation Viewer

Static demonstration site for the final-year project *Battery Energy Storage System
for Frequency Regulation in the Sri Lankan Grid*, University of Ruhuna, Department
of Electrical and Information Engineering.

The site is a **viewer for pre-exported MATLAB/Simulink plots**. Nothing is
simulated at runtime. You pick a scenario, make one to three selections, and a
figure appears with its key metrics.

| | |
|---|---|
| Model | 40 MW grid-tied lithium BESS, droop-based converter controller, converter level |
| Network | Modified IEEE 9-bus test system, BESS and frequency measurement at bus 6 |
| Droop gain | 80 MW/Hz |
| Nominal frequency | 50 Hz |
| Scenarios | 5 primary frequency control + 1 secondary frequency control |

Authors: H.N.M.D. Chandrarathna (EG/2021/4451), M.D. Sandamini (EG/2021/4780),
M.M.D. Senanayaka (EG/2021/4798), M.A.K.G.L.N. Senavirathne (EG/2021/4803).
Supervisor: Dr. Iromi Ranaweera. Co-supervisor: Ms. Tashma Silva.

---

## Running it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # -> dist/
```

| Script | What it does |
|---|---|
| `npm run dev` | Vite dev server |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the built output over HTTP |
| `npm run figures` | Write placeholder PNGs for any figure path that has no file yet |
| `npm run figures:list` | Print the figure export checklist |
| `npm run smoke` | Click through every selector combination in the built site and check it |

## Presenting offline

**Double-click `dist/index.html`.** No server, no network. This is the backup plan
for the viva and it is verified by `npm run smoke`, which drives the built output
over `file://` exactly as a projector laptop would.

Four things keep that working. Do not change them without re-running the smoke test:

1. **`base: './'`** in `vite.config.js` — every asset URL stays relative.
2. **`HashRouter`**, not `BrowserRouter` — path routing has no meaning under `file://`.
3. **Scenario data is a JS module import**, never `fetch()` — `fetch` on a `file://`
   page is blocked by CORS.
4. **A classic (non-module) script bundle.** Browsers refuse to load
   `<script type="module">` from a `file://` origin, because the document origin is
   `null` and the module fetch fails CORS. `vite.config.js` therefore builds an IIFE
   and rewrites the emitted tag to `<script defer>`. The `defer` is load-bearing:
   module scripts defer by default, classic scripts do not, and without it the
   bundle runs before `#root` exists and the page stays blank.

## Structure

```
src/
  data/scenarios.js          all six scenarios — the single source of truth
  pages/                     Home, ScenarioIndex, ScenarioDetail
  components/                ScenarioCard, SelectorChain, ResultViewer,
                             ParamTable, MetricChip, FigureFrame, FigureLightbox
public/figures/<id>/*.png    exported plots, one directory per scenario
scripts/                     figure manifest, placeholder generator, smoke test
```

`ScenarioDetail` is one component driven entirely by the data. **Adding a scenario
must never require new JSX** — if it does, the abstraction has broken.

## Editing the data

Everything on a scenario page comes from one object in `src/data/scenarios.js`.

```js
{
  id, group: 'primary' | 'secondary', order, code, title, summary,
  description: [ 'paragraph', ... ],
  blockDiagram: 'figures/<id>/block-diagram.png',
  blockDiagramCaption: 'Fig 4.x — ...',
  eventParams: [{ label, value }],
  selectors: [
    { id, label, type: 'dropdown' | 'buttons',
      options: [{
        v, label,
        panel, panelCaption,               // optional image shown between steps
        blockDiagram, blockDiagramCaption, // optional per-option diagram override
      }] }
  ],
  results: {
    'optA|freq': { img, caption, metrics: [...], note },
  },
}
```

**Result keys** are the chosen option values joined with `|`, in selector order.
A scenario with one selector uses a bare value (`'freq'`); three selectors give
`'add|l1|freq'`. A key that is missing from `results` shows *"Figure not yet
available"* rather than crashing.

**Metrics** take two shapes:

```js
{ k: 'BESS peak power', v: '33.32 MW' }                              // single value
{ k: 'Nadir', without: '49.31 Hz', withBess: '49.58 Hz',             // before/after
  delta: '+0.27 Hz' }                                                //  pair
```

A pair renders both values and the improvement, dropping the shared unit from the
first so the line does not wrap. Keep to **eight metrics or fewer per result** —
that is what the fixed-height panel holds without scrolling.

**Selector behaviour.** Steps unlock in order; step *N+1* is visible but disabled
until step *N* is answered, and changing an earlier step clears every answer after
it along with the displayed result.

**Fixed height.** The result panel is 884 px whatever it contains. Switching
frequency ↔ power sharing must never reflow the page, because the panel is being
read off a projector. `npm run smoke` asserts this across all 32 combinations.

## Figures

**The folder path is the selection path.** Each selector you answer adds one
folder level; the final selector is the filename. So choosing *Generator tripping
event* → *Generator 2* → *Frequency* displays:

```
public/figures/gen-trip/g2/freq.png
              │         │   └─ last selector -> filename
              │         └─ first selector value
              └─ scenario id
```

Nothing else is needed to connect an image — drop a PNG at the path and that
selection shows it. A scenario with only one selector has no subfolder
(`line-fault/freq.png`); one with three has two levels (`sfr/add/l1/freq.png`).
Each scenario folder also holds `block-diagram.png`, shown above the selectors,
and any option with its own diagram or input profile gets them inside that
option's folder as `block-diagram.png` and `profile.png`.

Export at **1200 × 900** or wider; the frame scales to fit and preserves aspect
ratio.

Every path below currently holds a **generated placeholder**. Drop the real export
on top of it, keeping the filename. `npm run figures` fills any gaps and will never
overwrite a real figure — placeholders are tagged with a `dc-placeholder` PNG chunk
and only those are replaced by `npm run figures -- --force`.

Regenerate this list at any time with `npm run figures:list`.

### SC-01 — Load adding and shedding event

| | Drop the image here | Shown when you select |
|---|---|---|
| ☐ | `public/figures/load-change/block-diagram.png` | always — before any selection |
| ☐ | `public/figures/load-change/a/freq.png` | `a` → `freq` |
| ☐ | `public/figures/load-change/a/share.png` | `a` → `share` |
| ☐ | `public/figures/load-change/b/freq.png` | `b` → `freq` |
| ☐ | `public/figures/load-change/b/share.png` | `b` → `share` |
| ☐ | `public/figures/load-change/c/freq.png` | `c` → `freq` |
| ☐ | `public/figures/load-change/c/share.png` | `c` → `share` |

### SC-02 — Generator tripping event

| | Drop the image here | Shown when you select |
|---|---|---|
| ☐ | `public/figures/gen-trip/block-diagram.png` | always — before any selection |
| ☐ | `public/figures/gen-trip/g2/freq.png` | `g2` → `freq` |
| ☐ | `public/figures/gen-trip/g2/share.png` | `g2` → `share` |
| ☐ | `public/figures/gen-trip/g3/freq.png` | `g3` → `freq` |
| ☐ | `public/figures/gen-trip/g3/share.png` | `g3` → `share` |

### SC-03 — Line fault event

| | Drop the image here | Shown when you select |
|---|---|---|
| ☐ | `public/figures/line-fault/block-diagram.png` | always — before any selection |
| ☐ | `public/figures/line-fault/vpcc.png` | `vpcc` |
| ☐ | `public/figures/line-fault/ipcc.png` | `ipcc` |
| ☐ | `public/figures/line-fault/share.png` | `share` |
| ☐ | `public/figures/line-fault/freq.png` | `freq` |

### SC-04 — Line tripping event

| | Drop the image here | Shown when you select |
|---|---|---|
| ☐ | `public/figures/line-trip/block-diagram.png` | always — before any selection |
| ☐ | `public/figures/line-trip/freq.png` | `freq` |
| ☐ | `public/figures/line-trip/share.png` | `share` |

### SC-05 — PV integration

| | Drop the image here | Shown when you select |
|---|---|---|
| ☐ | `public/figures/pv-integration/block-diagram.png` | always — before any selection |
| ☐ | `public/figures/pv-integration/pv3/block-diagram.png` | `pv3` — network model |
| ☐ | `public/figures/pv-integration/pv3/profile.png` | `pv3` — input profile |
| ☐ | `public/figures/pv-integration/pv20/block-diagram.png` | `pv20` — network model |
| ☐ | `public/figures/pv-integration/pv20/profile.png` | `pv20` — input profile |
| ☐ | `public/figures/pv-integration/pv3/freq.png` | `pv3` → `freq` |
| ☐ | `public/figures/pv-integration/pv3/share.png` | `pv3` → `share` |
| ☐ | `public/figures/pv-integration/pv20/freq.png` | `pv20` → `freq` |
| ☐ | `public/figures/pv-integration/pv20/share.png` | `pv20` → `share` |

### SC-06 — Secondary frequency regulation

| | Drop the image here | Shown when you select |
|---|---|---|
| ☐ | `public/figures/sfr/block-diagram.png` | always — before any selection |
| ☐ | `public/figures/sfr/add/l1/freq.png` | `add` → `l1` → `freq` |
| ☐ | `public/figures/sfr/add/l1/share.png` | `add` → `l1` → `share` |
| ☐ | `public/figures/sfr/add/l2/freq.png` | `add` → `l2` → `freq` |
| ☐ | `public/figures/sfr/add/l2/share.png` | `add` → `l2` → `share` |
| ☐ | `public/figures/sfr/add/l3/freq.png` | `add` → `l3` → `freq` |
| ☐ | `public/figures/sfr/add/l3/share.png` | `add` → `l3` → `share` |
| ☐ | `public/figures/sfr/shed/l1/freq.png` | `shed` → `l1` → `freq` |
| ☐ | `public/figures/sfr/shed/l1/share.png` | `shed` → `l1` → `share` |
| ☐ | `public/figures/sfr/shed/l2/freq.png` | `shed` → `l2` → `freq` |
| ☐ | `public/figures/sfr/shed/l2/share.png` | `shed` → `l2` → `share` |
| ☐ | `public/figures/sfr/shed/l3/freq.png` | `shed` → `l3` → `freq` |
| ☐ | `public/figures/sfr/shed/l3/share.png` | `shed` → `l3` → `share` |

**42 figures in total.**

## Known gaps

Everything below is scaffolded and navigable, but carries `TBD` in place of real
numbers. Search `src/data/scenarios.js` for `TBD` to find them all.

| Scenario | Gap | Why |
|---|---|---|
| SC-01 Load adding and shedding | Load event options 2 and 3 | Dropdown labelled `Option 1/2/3` as placeholders — the real event descriptions were not supplied. Option 1 carries the real metrics. |
| SC-02 Generator tripping | Generator 3 trip, both results | Not in the report. |
| SC-02 Generator tripping | Generator 2 power sharing metrics | Figure is referenced but no numbers were given for it. |
| SC-05 PV integration | `pv3` frequency numeric values | Only the qualitative comparison (shallower nadir, shorter settling) was given. |
| SC-05 PV integration | `pv3` power sharing | May not have been exported at all — confirm. |
| SC-06 Secondary regulation | Load options 2 and 3 | Dropdown placeholders, as SC-01. |
| SC-06 Secondary regulation | Load shedding, all nine results | Not in the report. |

Figure numbers shown as **`Fig TBD`** in a caption are ones the report did not
state. They are deliberately not invented — replace the literal text `Fig TBD` in
`src/data/scenarios.js` with the real reference.

## Design

Taken from the Claude Design canvas for this project: neutral base, a single teal
accent (`#0f5c68`) used only for active selection state and improvement figures,
flat surfaces with hairline borders, no drop shadows. IBM Plex Sans and IBM Plex
Mono are **self-hosted** via `@fontsource` (latin subset) — there is no Google
Fonts CDN link, because the site must work with no network. Monospace is used for
every numeric value and bus label. Light mode only, desktop-first at 1440 px and
holding at 1280 px.

## Keyboard

| Key | Action |
|---|---|
| `←` `→` | Previous / next scenario, on a scenario page |
| `Enter` / `Space` | Enlarge the focused figure |
| `Esc` | Close the lightbox, or an open dropdown |
| `Tab` | Move through selectors; focus ring is the accent colour |
