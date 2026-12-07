// Stanley Cup page copy. Every line is verbatim from the team's slides or final report
// (typos fixed only where marked FIXED). Nothing here is written fresh.
export const title = 'Stanley Cup Challenge';            // slide 1 title
export const meta = 'Team Echo, team of six, Spring 2026';  // team from slide 1; term from report date

// Report, Introduction (first sentence).
export const lead = 'The objective of this project was to construct a thermally insulated Stanley Cup capable of minimizing heat transfer and maintaining the lowest possible water temperature increase under external heating conditions.';

// Slides, "Design Considerations".
export const constraints = [
  'Contain 1.5 cups of water',
  'Flat bottom must fit within 3” diameter x 3” depth',
  'Cup must fit within 4.5” x 4.5” x 12” box',
  'Must insulate against both hot-plate conduction and radiation',
  'Must survive 30” drop',
  'Must minimize ΔT',
];

// Prediction slides, "System Inputs".
export const inputs = ['Room Temperature Water', '60 °C Hotplate', '2×150W Radiative Heaters'];

// Layers: names from the CAD slide labels, lines from "Fabrication Methods" and the report's material table.
export type Layer = { id: string; part: 'shell' | 'lid' | 'steel' | null; name: string; line: string; prop: string; cut?: boolean };
export const layers: Layer[] = [
  { id: 'shell', part: 'shell', name: 'External shell', line: '3d print main body portions (ABS plastic)', prop: 'PLA Plastic (20% infil, 3.81mm) k = 0.04676 W/m·K' },
  { id: 'foam', part: 'shell', cut: true, name: 'Polyurethane spray foam', line: 'Fill interior upper air gap with Polyurethane foam', prop: 'Polyurethane Spray Foam (47.75 mm linear) k = 0.025 W/m·K' }, // FIXED: "foal"
  { id: 'foil', part: 'shell', name: 'Mylar foil', line: 'Wrap layer of mylar foil around exterior of Stanley Cup (shiny side out)', prop: 'Aluminum Foil (0.2 mm) k = 235 W/m·K, α = 0.2' },
  { id: 'ceramic', part: 'shell', cut: true, name: 'Ceramic fiber insulator', line: 'Ceramic fiber in lower air gap', prop: '' },
  { id: 'steel', part: 'steel', name: 'Stainless steel cup', line: '', prop: 'Stainless Steel Cup (1.5 mm thick) k = 20 W/m·K' },
  { id: 'lid', part: 'lid', name: 'Lid', line: '', prop: '' },
];

// Report, "Prediction Calculation" chain (numbers exactly as written).
export const calc = [
  { label: 'Radiative heat input', eq: 'Q_in,rad = Q_tot,rad × α = 300 W × 0.2 = 60 W' },
  { label: 'Bottom resistance', eq: 'R_bot = R_PLA + R_Poly + R_St = 27.17 + 636.7 + 0.025 = 664 K/W' },
  { label: 'Conductive heat input', eq: 'Q_in,cond = (T_hp − T_w) / R_bot = 40 K / 664 K/W = 0.060 W' },
  { label: 'Temperature rise', eq: 'ΔT = Q_in,tot × Δt / (m × c_p) = 60.06 W × 120 s / (0.355 kg × 4186 J/kg·K) = 4.89 °C' },
];

// Prediction slides, "Simplifying Assumptions".
export const assumptions = [
  'No Convective Heat Transfer from Air',
  'Assume all 150W from the Heaters reach the Stanley Cup',
  'Assume no contact resistances',
  '1D calculations',
  'The k for 20% Infill PLA is the weighted k values of Air and PLA',
  'Use average steel cup diameter: (0.086 + 0.062)/2 =0.074m',
];

export const predicted = 4.89; // °C over 120 s (report)
export const measured = 0.6867536; // °C (report)

// Report, "Physical Test Results".
export const tests = [
  { name: 'Volume requirement (1.5 cups)', pass: true },
  { name: 'Flat bottom', pass: true },
  { name: 'Cup holder fit (3-in. diameter)', pass: true },
  { name: 'Leak test (upright and tilted)', pass: false },
  { name: 'Hot plate survival (60 ℃)', pass: true },
  { name: 'Drop test (30-in. table height)', pass: true },
];

// Report, Discussion (one sentence) and Conclusion (one sentence).
export const takeaway = 'The Echo Team cup performed substantially better in competition than the simplified prediction model suggested.';
export const lesson = 'In this case, the model correctly identified radiation as the dominant heat input pathway and motivated the aluminum foil reflective layer as the most impactful design decision, both of which proved to be correct.';
export const next = 'Additionally, improving the lid sealing mechanism would reduce convective losses and prevent leakage during handling/tipping.';
