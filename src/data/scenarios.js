/**
 * Single source of truth for the viewer.
 *
 * Imported as a JS module — never fetched — so the built site works from
 * file://. Adding a scenario must never require new JSX: ScenarioDetail is
 * driven entirely by the shapes described below.
 *
 *   selectors[]        ordered steps. step N+1 unlocks when step N is answered.
 *   selectors[].type   'dropdown' | 'buttons'
 *   options[].panel    optional image shown between this step and the next
 *   options[].blockDiagram
 *                      optional override of the scenario block diagram, applied
 *                      when this option is chosen (used by PV integration)
 *   results            keyed by the chosen values joined with '|'
 *   metrics[]          { k, v }                        single value
 *                      { k, without, withBess, delta } before/after pair
 */

export const project = {
  title:
    'Battery Energy Storage System for Frequency Regulation in the Sri Lankan Grid',
  university: 'University of Ruhuna',
  department: 'Department of Electrical and Information Engineering',
  year: '2026',
  authors: [
    { name: 'H.N.M.D. Chandrarathna', reg: 'EG/2021/4451' },
    { name: 'M.D. Sandamini', reg: 'EG/2021/4780' },
    { name: 'M.M.D. Senanayaka', reg: 'EG/2021/4798' },
    { name: 'M.A.K.G.L.N. Senavirathne', reg: 'EG/2021/4803' },
  ],
  supervisors: [
    { name: 'Dr. Iromi Ranaweera', role: 'Supervisor' },
    { name: 'Ms. Tashma Silva', role: 'Co-supervisor' },
  ],
  facts: [
    { v: '9-bus', k: 'IEEE test system' },
    { v: '40 MW', k: 'BESS rating' },
    { v: '80 MW/Hz', k: 'Droop gain' },
    { v: '50 Hz', k: 'Nominal frequency' },
  ],
  abstract:
    'A 40 MW grid-tied lithium battery energy storage system with a droop-based converter controller, modelled at converter level in MATLAB/Simulink on a modified IEEE 9-bus test system. The BESS is connected at bus 6 and frequency is measured at bus 6. Six disturbance scenarios compare the grid with and without the BESS. This site is a viewer for the exported simulation results — nothing is computed in the browser.',
}

export const groupLabels = {
  primary: 'Primary frequency control',
  secondary: 'Secondary frequency control',
}

export const scenarios = [
  /* ------------------------------------------------------------------ 1 */
  {
    id: 'load-change',
    group: 'primary',
    order: 1,
    code: 'SC-01',
    title: 'Load adding and shedding event',
    summary:
      'Step load connection and disconnection by circuit breaker, exercising BESS discharge and charge in a single run.',
    description: [
      'Two step disturbances are applied within one run so that both directions of BESS operation are exercised. At t = 5 s a 90 MW load block is connected at bus 6, driving the system under-frequency; at t = 15 s a 100 MW block is disconnected at bus 5, driving it over-frequency. The battery therefore discharges into the first event and charges during the second with no change of controller mode.',
      'Without the BESS the imbalance is met by machine inertia followed by the governors of the three synchronous units. With the 40 MW converter connected at bus 6 and a droop gain of 80 MW/Hz, converter power is commanded in proportion to the frequency error measured at that bus, so it acts ahead of the governor response rather than alongside it.',
      'The comparison reports nadir, peak, settling frequency and settling time for the runs with and without the BESS. Because the converter holds no energy set point of its own, its output returns toward zero as the governors take up the imbalance.',
    ],
    blockDiagram: 'figures/load-change/block-diagram.png',
    blockDiagramCaption: 'Fig 4.4 — Load adding and shedding event model',
    eventParams: [
      { label: 'Test system', value: 'IEEE 9-bus, modified' },
      { label: 'Load added', value: '90 MW at bus 6' },
      { label: 'Load add instant', value: 't = 5.0 s' },
      { label: 'Load shed', value: '100 MW at bus 5' },
      { label: 'Load shed instant', value: 't = 15.0 s' },
      { label: 'BESS rating', value: '40 MW at bus 6' },
      { label: 'Droop gain', value: '80 MW/Hz' },
      { label: 'Frequency measured at', value: 'Bus 6' },
    ],
    selectors: [
      {
        id: 'event',
        label: 'Select load event',
        type: 'dropdown',
        options: [
          { v: 'a', label: 'Option 1' },
          { v: 'b', label: 'Option 2' },
          { v: 'c', label: 'Option 3' },
        ],
      },
      {
        id: 'result',
        label: 'Result',
        type: 'buttons',
        options: [
          { v: 'freq', label: 'Frequency' },
          { v: 'share', label: 'Power sharing' },
        ],
      },
    ],
    results: {
      'a|freq': {
        img: 'figures/load-change/a/freq.png',
        caption:
          'Fig TBD — Frequency at bus 6 through the load adding and shedding sequence, with and without BESS.',
        metrics: [
          {
            k: 'Nadir — load add',
            without: '49.31 Hz',
            withBess: '49.58 Hz',
            delta: '+0.27 Hz',
          },
          {
            k: 'Settling frequency',
            without: '49.61 Hz',
            withBess: '49.71 Hz',
            delta: '+0.10 Hz',
          },
          {
            k: 'Settling time — add',
            without: '9.47 s',
            withBess: '7.94 s',
            delta: '−1.53 s',
          },
          {
            k: 'Peak — load shed',
            without: '50.44 Hz',
            withBess: '50.20 Hz',
            delta: '−0.24 Hz',
          },
          {
            k: 'Settling time — shed',
            without: '20.53 s',
            withBess: '18.66 s',
            delta: '−1.87 s',
          },
        ],
        note: 'The converter responds in both directions from the same droop characteristic; no mode switch occurs between the two events.',
      },
      'a|share': {
        img: 'figures/load-change/a/share.png',
        caption:
          'Fig 4.6 — Active power sharing between the three synchronous units and the BESS.',
        metrics: [
          {
            k: 'Generator 1',
            without: '87.73 MW',
            withBess: '114.32 MW',
            delta: '+26.59 MW',
          },
          {
            k: 'Generator 2',
            without: '163.00 MW',
            withBess: '188.26 MW',
            delta: '+25.26 MW',
          },
          {
            k: 'Generator 3',
            without: '84.98 MW',
            withBess: '99.69 MW',
            delta: '+14.71 MW',
          },
          {
            k: 'BESS',
            without: '0 MW',
            withBess: '23.14 MW',
            delta: '+23.14 MW',
          },
          { k: 'BESS after load shed', v: '2.32 MW absorbed' },
        ],
        note: 'Pre-disturbance values against post-load-add values. After the load shed at t = 15 s the BESS reverses to absorb 2.32 MW.',
      },
      'b|freq': {
        img: 'figures/load-change/b/freq.png',
        caption: 'Fig TBD — Frequency at bus 6 for load event option 2.',
        metrics: [
          { k: 'Nadir', v: 'TBD' },
          { k: 'Settling frequency', v: 'TBD' },
          { k: 'Settling time', v: 'TBD' },
        ],
        note: 'Load event option 2 is not yet defined. Supply the event description and metrics.',
      },
      'b|share': {
        img: 'figures/load-change/b/share.png',
        caption: 'Fig TBD — Active power sharing for load event option 2.',
        metrics: [{ k: 'Power sharing', v: 'TBD' }],
        note: 'Load event option 2 is not yet defined.',
      },
      'c|freq': {
        img: 'figures/load-change/c/freq.png',
        caption: 'Fig TBD — Frequency at bus 6 for load event option 3.',
        metrics: [
          { k: 'Nadir', v: 'TBD' },
          { k: 'Settling frequency', v: 'TBD' },
          { k: 'Settling time', v: 'TBD' },
        ],
        note: 'Load event option 3 is not yet defined. Supply the event description and metrics.',
      },
      'c|share': {
        img: 'figures/load-change/c/share.png',
        caption: 'Fig TBD — Active power sharing for load event option 3.',
        metrics: [{ k: 'Power sharing', v: 'TBD' }],
        note: 'Load event option 3 is not yet defined.',
      },
    },
  },

  /* ------------------------------------------------------------------ 2 */
  {
    id: 'gen-trip',
    group: 'primary',
    order: 2,
    code: 'SC-02',
    title: 'Generator tripping event',
    summary:
      'Loss of the largest in-service unit at t = 10 s — the most severe single-unit contingency in the model.',
    description: [
      'Generator 2 is a 192 MVA machine at bus 2 supplying 163 MW, or 48.5 % of system demand. Its loss at t = 10 s is the most severe single-unit contingency the model contains.',
      'The case differs from an equivalent load step in more than magnitude. Removing the machine also removes its inertial contribution, its damping and its share of the governor droop, so the initial rate of change of frequency is steeper and the two remaining units must cover a larger fraction of the deficit from a weaker system.',
      'The 40 MW converter reaches its rating almost immediately and remains saturated for most of the event. The droop gain is therefore not the binding constraint here — the installed power rating is, which is why the improvement in settling time is proportionally larger than the improvement in nadir.',
    ],
    blockDiagram: 'figures/gen-trip/block-diagram.png',
    blockDiagramCaption: 'Fig 4.8 — Generator tripping event model',
    eventParams: [
      { label: 'Tripped unit', value: 'Generator 2, bus 2' },
      { label: 'Machine rating', value: '192 MVA' },
      { label: 'Pre-trip output', value: '163 MW' },
      { label: 'Share of demand', value: '48.5 %' },
      { label: 'Trip instant', value: 't = 10.0 s' },
      { label: 'BESS rating', value: '40 MW at bus 6' },
      { label: 'Droop gain', value: '80 MW/Hz' },
      { label: 'BESS initial SOC', value: '50 %' },
    ],
    selectors: [
      {
        id: 'unit',
        label: 'Tripped generator',
        type: 'dropdown',
        options: [
          { v: 'g2', label: 'Generator 2 — 163 MW, bus 2' },
          { v: 'g3', label: 'Generator 3 — bus 3' },
        ],
      },
      {
        id: 'result',
        label: 'Result',
        type: 'buttons',
        options: [
          { v: 'freq', label: 'Frequency' },
          { v: 'share', label: 'Power sharing' },
        ],
      },
    ],
    results: {
      'g2|freq': {
        img: 'figures/gen-trip/g2/freq.png',
        caption:
          'Fig TBD — Frequency at bus 6 following the loss of generator 2, with and without BESS.',
        metrics: [
          {
            k: 'Nadir',
            without: '44.75 Hz',
            withBess: '47.12 Hz',
            delta: '+2.37 Hz',
          },
          { k: 'Maximum deviation', v: '45.1 % reduction' },
          {
            k: 'Settling frequency',
            without: '48.86 Hz',
            withBess: '49.14 Hz',
            delta: '+0.28 Hz',
          },
          {
            k: 'Settling time',
            without: '53.57 s',
            withBess: '23.23 s',
            delta: '−30.34 s',
          },
          {
            k: 'BESS SOC',
            without: '50.00 %',
            withBess: '47.14 %',
            delta: '−2.86 pp',
          },
        ],
        note: 'The converter saturates at its 40 MW rating for most of the event, so the response is rating-limited rather than droop-limited.',
      },
      'g2|share': {
        img: 'figures/gen-trip/g2/share.png',
        caption:
          'Fig TBD — Active power sharing following the loss of generator 2.',
        metrics: [
          { k: 'Generator 1', v: 'TBD' },
          { k: 'Generator 3', v: 'TBD' },
          { k: 'BESS peak output', v: 'TBD' },
        ],
        note: 'Power sharing values for this case are not in the report. Supply the exported plot and the settled outputs.',
      },
      'g3|freq': {
        img: 'figures/gen-trip/g3/freq.png',
        caption:
          'Fig TBD — Frequency at bus 6 following the loss of generator 3.',
        metrics: [
          { k: 'Nadir', v: 'TBD' },
          { k: 'Settling frequency', v: 'TBD' },
          { k: 'Settling time', v: 'TBD' },
          { k: 'BESS SOC', v: 'TBD' },
        ],
        note: 'The generator 3 trip case is not in the report. Scaffolded for a later run.',
      },
      'g3|share': {
        img: 'figures/gen-trip/g3/share.png',
        caption:
          'Fig TBD — Active power sharing following the loss of generator 3.',
        metrics: [{ k: 'Power sharing', v: 'TBD' }],
        note: 'The generator 3 trip case is not in the report. Scaffolded for a later run.',
      },
    },
  },

  /* ------------------------------------------------------------------ 3 */
  {
    id: 'line-fault',
    group: 'primary',
    order: 3,
    code: 'SC-03',
    title: 'Line fault event',
    summary:
      'Self-clearing three-phase-to-ground fault on the most heavily loaded line — a voltage disturbance, not a power imbalance.',
    description: [
      'A three-phase-to-ground fault is applied at the bus 5 terminal of the line between bus 5 and bus 7, the most heavily loaded line in the network at 87.06 MW. The fault is applied at t = 5 s and self-clears at t = 5.2 s. No protection operates, so network topology and the generation–demand balance are identical before and after the event.',
      'This is therefore a voltage disturbance rather than a power imbalance. No steady-state frequency improvement is expected, and none is observed. The contribution of the BESS is confined to damping the oscillation that follows fault clearance.',
      'Converter behaviour under a severely depressed terminal voltage is the object of the study, so PCC voltage and current are reported alongside frequency and power sharing. Reactive current injection during the fault is not implemented in this model.',
    ],
    blockDiagram: 'figures/line-fault/block-diagram.png',
    blockDiagramCaption: 'Fig 4.12 — Line fault event model',
    eventParams: [
      { label: 'Fault type', value: 'L-L-L-G' },
      { label: 'Location', value: 'Line 5–7, bus 5 terminal' },
      { label: 'Line loading', value: '87.06 MW' },
      { label: 'Applied at', value: 't = 5.0 s' },
      { label: 'Cleared at', value: 't = 5.2 s, self-clearing' },
      { label: 'Duration', value: '200 ms' },
      { label: 'Protection operation', value: 'None' },
      { label: 'Reactive current injection', value: 'Not implemented' },
    ],
    selectors: [
      {
        id: 'result',
        label: 'Result',
        type: 'buttons',
        options: [
          { v: 'vpcc', label: 'PCC voltage' },
          { v: 'ipcc', label: 'PCC current' },
          { v: 'share', label: 'Power sharing' },
          { v: 'freq', label: 'Frequency' },
        ],
      },
    ],
    results: {
      vpcc: {
        img: 'figures/line-fault/vpcc.png',
        caption: 'Fig 4.13 — RMS voltage at the point of common coupling.',
        metrics: [
          { k: 'Pre-fault voltage', v: '462 V rms' },
          { k: 'During fault', v: '≈128 V rms' },
          { k: 'Recovery time', v: '≈7 s' },
        ],
        note: 'The converter rides through the depression and resumes frequency support as the terminal voltage recovers.',
      },
      ipcc: {
        img: 'figures/line-fault/ipcc.png',
        caption:
          'Fig 4.15 — Converter current at the point of common coupling.',
        metrics: [
          { k: 'Peak current', v: '≈3.2 × 10⁴ A' },
          { k: 'Rated peak', v: '4.08 × 10⁴ A' },
          { k: 'Fraction of rating', v: '0.8 ×' },
        ],
        note: 'The converter remained within its rated current throughout the fault; no current limiting was reached.',
      },
      share: {
        img: 'figures/line-fault/share.png',
        caption: 'Fig 4.19 — Active power sharing during and after the fault.',
        metrics: [
          { k: 'BESS peak absorption', v: '≈26 MW' },
          { k: 'Direction', v: 'Charging' },
          { k: 'Limited by', v: 'Terminal voltage' },
        ],
        note: 'The absorbed power is the correct direction for an over-frequency excursion. The ceiling is set by the depressed terminal voltage rather than by the 40 MW rating.',
      },
      freq: {
        img: 'figures/line-fault/freq.png',
        caption:
          'Fig 4.17 — Frequency at bus 6 during and after the fault, with and without BESS.',
        metrics: [
          {
            k: 'First peak',
            without: '50.54 Hz',
            withBess: '50.57 Hz',
            delta: '+0.03 Hz',
          },
          {
            k: 'Second peak',
            without: '50.46 Hz',
            withBess: '50.38 Hz',
            delta: '−0.08 Hz',
          },
          {
            k: 'Third peak',
            without: '50.26 Hz',
            withBess: '50.15 Hz',
            delta: '−0.11 Hz',
          },
          {
            k: 'Fourth peak',
            without: '50.05 Hz',
            withBess: '50.02 Hz',
            delta: '−0.03 Hz',
          },
        ],
        note: 'An over-frequency event. The first peak is marginally higher with the BESS connected; every subsequent peak is damped, which is the intended effect for a disturbance that creates no lasting imbalance.',
      },
    },
  },

  /* ------------------------------------------------------------------ 4 */
  {
    id: 'line-trip',
    group: 'primary',
    order: 4,
    code: 'SC-04',
    title: 'Line tripping event',
    summary:
      'Breaker opens the bus 5 – bus 7 line, taking the ring topology radial with no change in generation–demand balance.',
    description: [
      'A three-phase breaker opens the line between bus 5 and bus 7 at t = 5 s with no preceding fault. The ring topology of the test system becomes radial, 5–4–6–9–8–7, and the 87 MW previously carried on the tripped line redistributes over the remaining path.',
      'No generation–demand imbalance is created; only line flows change. The case is included to confirm that the droop controller does not respond to a disturbance that does not call for it, and the BESS correctly remains near idle throughout.',
      'Oscillation amplitude differs by bus according to electrical distance from each machine. All buses return to nominal with no steady-state deviation. The simulation runs for 35 s.',
    ],
    blockDiagram: 'figures/line-trip/block-diagram.png',
    blockDiagramCaption: 'Fig 4.20 — Post-trip radial topology',
    eventParams: [
      { label: 'Tripped line', value: 'Bus 5 – bus 7' },
      { label: 'Line length', value: '100 km' },
      { label: 'r1', value: '0.01273 Ω/km' },
      { label: 'r0', value: '0.3864 Ω/km' },
      { label: 'Pre-disturbance loading', value: '87 MW' },
      { label: 'Trip instant', value: 't = 5.0 s' },
      { label: 'Topology', value: 'Ring → radial' },
      { label: 'Simulation window', value: '0 – 35 s' },
    ],
    selectors: [
      {
        id: 'result',
        label: 'Result',
        type: 'buttons',
        options: [
          { v: 'freq', label: 'Frequency' },
          { v: 'share', label: 'Power sharing' },
        ],
      },
    ],
    results: {
      freq: {
        img: 'figures/line-trip/freq.png',
        caption:
          'Fig 4.21 — Bus frequencies following the line trip, grouped by generator.',
        metrics: [
          { k: 'Buses 2, 7, 8 — gen 2', v: '0.09 Hz' },
          { k: 'Buses 3, 9 — gen 3', v: '0.07 Hz' },
          { k: 'Buses 1, 4, 5, 6 — gen 1', v: '0.04 Hz' },
          { k: 'Settled by', v: '15 s' },
          { k: 'Steady-state deviation', v: 'None' },
        ],
        note: 'Oscillation amplitude scales with electrical proximity to each machine. No steady-state error arises because the event creates no power imbalance.',
      },
      share: {
        img: 'figures/line-trip/share.png',
        caption: 'Fig 4.22 — Active power sharing following the line trip.',
        metrics: [
          { k: 'Generator 2 swing', v: '149 – 182 MW' },
          { k: 'Return to pre-disturbance', v: '15 s' },
          { k: 'BESS ripple', v: '+2.89 / −1.23 MW' },
        ],
        note: 'All generators return to their pre-disturbance output. The BESS contribution is ripple only, confirming that the droop loop does not over-respond to a pure topology change.',
      },
    },
  },

  /* ------------------------------------------------------------------ 5 */
  {
    id: 'pv-integration',
    group: 'primary',
    order: 5,
    code: 'SC-05',
    title: 'PV integration',
    summary:
      'Two grid configurations compared, then a composite irradiance-step and load-shed disturbance on the 20 MW PV case.',
    description: [
      'A 20 MW photovoltaic plant at bus 5, equal to 10 % of system demand, is interfaced through a two-stage converter with maximum power point tracking. It contributes no inertia and carries no reserve, so any synchronous capacity it displaces is capacity removed from the frequency response of the system.',
      'Two grid configurations are compared. The first retains a 17 MW synchronous generator alongside 3 MW of PV; the second replaces that generator entirely with 20 MW of PV. Each configuration is driven by its own irradiance and cell temperature profile, shown once the configuration is selected.',
      'The 20 MW case is the main case study and applies a composite disturbance: irradiance steps from 500 to 30 W/m² at t = 15 s with cell temperature held at 25 °C, followed by a 90 MW load shed at bus 6 at t = 25 s. The simulation runs for 50 s with the BESS at 50 % initial state of charge, in primary frequency response mode only.',
      'Comparing the two configurations isolates the effect of displacing synchronous generation with PV: under the same disturbance the 3 MW case holds a shallower nadir and settles sooner than the 20 MW case.',
    ],
    blockDiagram: 'figures/pv-integration/block-diagram.png',
    blockDiagramCaption:
      'Fig 4.23 / 4.24 — Select a configuration to load its network model',
    eventParams: [
      { label: 'PV location', value: 'Bus 5' },
      { label: 'PV rating', value: '20 MW, 10 % of demand' },
      { label: 'Interface', value: 'Two-stage converter, MPPT' },
      { label: 'Inertia contribution', value: 'None' },
      { label: 'Reserve carried', value: 'None' },
      { label: 'Irradiance step', value: '500 → 30 W/m² at t = 15 s' },
      { label: 'Cell temperature', value: '25 °C, held' },
      { label: 'Load shed', value: '90 MW at bus 6, t = 25 s' },
      { label: 'Simulation window', value: '0 – 50 s' },
      { label: 'BESS initial SOC', value: '50 %' },
      { label: 'BESS mode', value: 'PFR only' },
    ],
    selectors: [
      {
        id: 'config',
        label: 'Configuration',
        type: 'buttons',
        options: [
          {
            v: 'pv3',
            label: '17 MW generator + 3 MW PV',
            panel: 'figures/pv-integration/pv3/profile.png',
            panelCaption:
              'Irradiance and cell temperature profile — 17 MW generator + 3 MW PV',
            blockDiagram: 'figures/pv-integration/pv3/block-diagram.png',
            blockDiagramCaption:
              'Fig 4.23 — 17 MW synchronous generator with 3 MW PV at bus 5',
          },
          {
            v: 'pv20',
            label: '20 MW PV',
            panel: 'figures/pv-integration/pv20/profile.png',
            panelCaption:
              'Irradiance and cell temperature profile — 20 MW PV',
            blockDiagram: 'figures/pv-integration/pv20/block-diagram.png',
            blockDiagramCaption:
              'Fig 4.24 — 20 MW PV at bus 5, no local synchronous unit',
          },
        ],
      },
      {
        id: 'result',
        label: 'Result',
        type: 'buttons',
        options: [
          { v: 'freq', label: 'Frequency' },
          { v: 'share', label: 'Power sharing' },
        ],
      },
    ],
    results: {
      'pv3|freq': {
        img: 'figures/pv-integration/pv3/freq.png',
        caption:
          'Fig 4.26 — Frequency at bus 6 for the 17 MW generator + 3 MW PV configuration.',
        metrics: [
          { k: 'Nadir', v: 'Shallower than 20 MW PV' },
          { k: 'Settling time', v: 'Shorter than 20 MW PV' },
          { k: 'Numeric values', v: 'TBD' },
        ],
        note: 'The comparison case. Retaining 17 MW of synchronous capacity holds a shallower nadir and settles sooner, showing that displacing synchronous generation with PV degrades frequency stability.',
      },
      'pv3|share': {
        img: 'figures/pv-integration/pv3/share.png',
        caption:
          'Fig TBD — Active power sharing for the 17 MW generator + 3 MW PV configuration.',
        metrics: [{ k: 'Power sharing', v: 'TBD' }],
        note: 'A power sharing figure may not have been exported for this configuration. Confirm whether one exists.',
      },
      'pv20|freq': {
        img: 'figures/pv-integration/pv20/freq.png',
        caption:
          'Fig 4.29 — Frequency at bus 6 through the irradiance step and subsequent load shed.',
        metrics: [
          {
            k: 'Settled after irradiance step',
            without: '49.956 Hz',
            withBess: '49.971 Hz',
            delta: '+0.015 Hz',
          },
          {
            k: 'Deviation after step',
            without: '0.044 Hz',
            withBess: '0.029 Hz',
            delta: '−34 %',
          },
          {
            k: 'Zenith',
            without: '50.757 Hz',
            withBess: '50.428 Hz',
            delta: '−0.329 Hz',
          },
          { k: 'Maximum deviation', v: '43.0 % reduction' },
          { k: 'Zenith reached', v: '0.74 s earlier' },
          {
            k: 'Settling frequency',
            without: '50.397 Hz',
            withBess: '50.285 Hz',
            delta: '−0.112 Hz',
          },
        ],
        note: 'Without the BESS the excursion leaves the 49.5 – 50.5 Hz operating band. With the BESS it stays inside it.',
      },
      'pv20|share': {
        img: 'figures/pv-integration/pv20/share.png',
        caption:
          'Fig 4.30 — Active power sharing through the irradiance step and load shed.',
        metrics: [
          { k: 'BESS after irradiance step', v: '2.36 MW discharge' },
          { k: 'BESS after load shed', v: '22.82 MW absorbed' },
          { k: 'Share of primary response', v: '28.3 %' },
        ],
        note: 'PV output at the PCC, Fig 4.31, falls from approximately 8.5 MW at 500 W/m² to approximately 0.5 MW after the step.',
      },
    },
  },

  /* ------------------------------------------------------------------ 6 */
  {
    id: 'sfr',
    group: 'secondary',
    order: 1,
    code: 'SC-06',
    title: 'Secondary frequency regulation',
    summary:
      'The integral loop drives area control error to zero and restores exactly 50.00 Hz once the primary response has settled.',
    description: [
      'Primary frequency response arrests a deviation but does not remove it — droop control settles at a frequency offset proportional to the imbalance. The secondary loop adds an integral term acting on the area control error, which drives that residual error to zero and restores exactly 50.00 Hz.',
      'Activation is event-driven rather than continuous. A settling detector with a 3 s dwell time confirms that the primary response has stabilised before the integral loop is released, which prevents secondary action from fighting primary action during the initial transient.',
      'Generators 1 and 2 participate with factors of 0.56 and 0.44; generator 3 is held at a fixed set point and therefore decays back to its pre-disturbance output. When the BESS is present the correction is split 90 % to the generators and 10 % to the BESS, so the converter assists restoration without being left holding a sustained energy commitment.',
      'The disturbance is a 90 MW step load at bus 6 at t = 10 s, over a 150 s simulation with the BESS at 50 % initial state of charge.',
    ],
    blockDiagram: 'figures/sfr/block-diagram.png',
    blockDiagramCaption:
      'Fig 3.8 — Secondary frequency regulation control flowchart',
    eventParams: [
      { label: 'Step load', value: '90 MW at bus 6' },
      { label: 'Event instant', value: 't = 10.0 s' },
      { label: 'Simulation window', value: '0 – 150 s' },
      { label: 'Activation', value: 'Event-driven' },
      { label: 'Dwell time', value: '3 s' },
      { label: 'Participation — G1', value: '0.56' },
      { label: 'Participation — G2', value: '0.44' },
      { label: 'Participation — G3', value: 'Fixed set point' },
      { label: 'Correction split', value: '90 % generators / 10 % BESS' },
      { label: 'BESS initial SOC', value: '50 %' },
      { label: 'Restoration target', value: '50.00 Hz' },
    ],
    selectors: [
      {
        id: 'event',
        label: 'Event',
        type: 'buttons',
        options: [
          { v: 'add', label: 'Load adding' },
          { v: 'shed', label: 'Load shedding' },
        ],
      },
      {
        id: 'load',
        label: 'Select load',
        type: 'dropdown',
        options: [
          { v: 'l1', label: 'Option 1' },
          { v: 'l2', label: 'Option 2' },
          { v: 'l3', label: 'Option 3' },
        ],
      },
      {
        id: 'result',
        label: 'Result',
        type: 'buttons',
        options: [
          { v: 'freq', label: 'Frequency' },
          { v: 'share', label: 'Power sharing' },
        ],
      },
    ],
    results: {
      'add|l1|freq': {
        img: 'figures/sfr/add/l1/freq.png',
        caption:
          'Fig 4.32 — Frequency restoration after a 90 MW step load, with and without BESS.',
        metrics: [
          {
            k: 'Nadir',
            without: '49.31 Hz',
            withBess: '49.58 Hz',
            delta: '+0.27 Hz',
          },
          {
            k: 'Residual error at handover',
            without: '0.39 Hz',
            withBess: '0.29 Hz',
            delta: '−0.10 Hz',
          },
          { k: 'Secondary loop activates', v: '18 s, both' },
          {
            k: 'Restoration time constant',
            without: '25 s',
            withBess: '14 s',
            delta: '−11 s',
          },
          {
            k: 'Within 0.01 Hz of nominal',
            without: '110 s',
            withBess: '68 s',
            delta: '−42 s',
          },
          { k: 'Final steady state', v: '50.00 Hz, both' },
          { k: 'BESS peak power', v: '33.32 MW' },
          { k: 'SOC excursion', v: '0.67 pp' },
        ],
        note: 'The BESS returns to 0 MW at the end of restoration, and the SOC excursion is small enough that no separate recovery cycle is required.',
      },
      'add|l1|share': {
        img: 'figures/sfr/add/l1/share.png',
        caption:
          'Fig 4.33 — Active power sharing through primary and secondary response.',
        metrics: [
          { k: 'Generator 1 settled', v: '≈142 MW' },
          { k: 'Generator 2 settled', v: '≈191 MW' },
          { k: 'Combined increase', v: '84.3 MW' },
          { k: 'Generator 3 settled', v: '≈85 MW' },
          { k: 'BESS settled', v: '0 MW' },
        ],
        note: 'Generator 3 decays back to its pre-disturbance output because its participation factor is zero. The BESS likewise decays to zero as the generators take over the correction.',
      },
      'add|l2|freq': {
        img: 'figures/sfr/add/l2/freq.png',
        caption: 'Fig TBD — Frequency restoration for load adding, option 2.',
        metrics: [
          { k: 'Nadir', v: 'TBD' },
          { k: 'Residual error at handover', v: 'TBD' },
          { k: 'Restoration time constant', v: 'TBD' },
        ],
        note: 'Load option 2 is not yet defined. Supply the load description and metrics.',
      },
      'add|l2|share': {
        img: 'figures/sfr/add/l2/share.png',
        caption: 'Fig TBD — Active power sharing for load adding, option 2.',
        metrics: [{ k: 'Power sharing', v: 'TBD' }],
        note: 'Load option 2 is not yet defined.',
      },
      'add|l3|freq': {
        img: 'figures/sfr/add/l3/freq.png',
        caption: 'Fig TBD — Frequency restoration for load adding, option 3.',
        metrics: [
          { k: 'Nadir', v: 'TBD' },
          { k: 'Residual error at handover', v: 'TBD' },
          { k: 'Restoration time constant', v: 'TBD' },
        ],
        note: 'Load option 3 is not yet defined. Supply the load description and metrics.',
      },
      'add|l3|share': {
        img: 'figures/sfr/add/l3/share.png',
        caption: 'Fig TBD — Active power sharing for load adding, option 3.',
        metrics: [{ k: 'Power sharing', v: 'TBD' }],
        note: 'Load option 3 is not yet defined.',
      },
      'shed|l1|freq': {
        img: 'figures/sfr/shed/l1/freq.png',
        caption: 'Fig TBD — Frequency restoration for load shedding, option 1.',
        metrics: [
          { k: 'Peak', v: 'TBD' },
          { k: 'Residual error at handover', v: 'TBD' },
          { k: 'Restoration time constant', v: 'TBD' },
        ],
        note: 'The load shedding case under secondary regulation is not in the report. Scaffolded for a later run.',
      },
      'shed|l1|share': {
        img: 'figures/sfr/shed/l1/share.png',
        caption: 'Fig TBD — Active power sharing for load shedding, option 1.',
        metrics: [{ k: 'Power sharing', v: 'TBD' }],
        note: 'The load shedding case under secondary regulation is not in the report.',
      },
      'shed|l2|freq': {
        img: 'figures/sfr/shed/l2/freq.png',
        caption: 'Fig TBD — Frequency restoration for load shedding, option 2.',
        metrics: [{ k: 'Peak', v: 'TBD' }],
        note: 'The load shedding case under secondary regulation is not in the report.',
      },
      'shed|l2|share': {
        img: 'figures/sfr/shed/l2/share.png',
        caption: 'Fig TBD — Active power sharing for load shedding, option 2.',
        metrics: [{ k: 'Power sharing', v: 'TBD' }],
        note: 'The load shedding case under secondary regulation is not in the report.',
      },
      'shed|l3|freq': {
        img: 'figures/sfr/shed/l3/freq.png',
        caption: 'Fig TBD — Frequency restoration for load shedding, option 3.',
        metrics: [{ k: 'Peak', v: 'TBD' }],
        note: 'The load shedding case under secondary regulation is not in the report.',
      },
      'shed|l3|share': {
        img: 'figures/sfr/shed/l3/share.png',
        caption: 'Fig TBD — Active power sharing for load shedding, option 3.',
        metrics: [{ k: 'Power sharing', v: 'TBD' }],
        note: 'The load shedding case under secondary regulation is not in the report.',
      },
    },
  },
]

export const orderedScenarios = [...scenarios].sort((a, b) => {
  if (a.group !== b.group) return a.group === 'primary' ? -1 : 1
  return a.order - b.order
})

export const getScenario = (id) => scenarios.find((s) => s.id === id)

export const scenariosByGroup = (group) =>
  orderedScenarios.filter((s) => s.group === group)
