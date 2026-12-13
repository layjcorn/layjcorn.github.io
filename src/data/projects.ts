// Project index. Order here is the order on the homepage.
export type Project = {
  slug: string;
  title: string;
  context: string;      // where the work happened
  dates: string;
  summary: string;      // one or two sentences, shown on the homepage
  disciplines: string[];
  model: string;        // .glb in /public/models
  thumb: string;        // static render in /public/renders
};

export const projects: Project[] = [
  {
    slug: 'mower-guard',
    title: 'Radar-Actuated Mower Guard',
    context: 'Senior capstone, team of 8',
    dates: '2025–26',
    summary: 'A retrofit blade guard for riding mowers that drops in 46 ms when mmWave radar sees a person, with no input from the operator. Prototype built for under 20% of the mower’s cost.',
    disciplines: ['Mechanical design', 'Embedded controls', 'Testing'],
    model: '/models/master.glb',
    thumb: '/renders/mower-guard.png',
  },
  {
    slug: 'smart-faucet',
    title: 'Hands-Free Faucet Valve',
    context: 'Propeller 2 build',
    dates: 'Spring 2026',
    summary: 'Opens when a hand is under the tap and closes when it leaves.',
    disciplines: ['Circuit design', 'Spin2 firmware', 'Motor control'],
    model: '/models/faucet/faucet.glb',
    thumb: '/renders/mechatronics.png',
  },
  {
    slug: 'arcade-game',
    title: 'Romance of Three Kingdoms',
    context: 'Propeller 2 build, team of 2',
    dates: 'Spring 2026',
    summary: 'In this game, the two players must defend the lamps from incoming Wei soldiers. The game functions similar to whack-a-mole.',
    disciplines: ['Spin2 firmware', 'Game logic'],
    model: '/models/tv.glb',
    thumb: '/renders/mechatronics.png',
  },
  {
    slug: 'insulated-cup',
    title: 'Insulated Cup Design',
    context: 'Team Echo, team of six',
    dates: 'Spring 2026',
    summary: '',
    disciplines: ['Heat transfer', 'CAD', 'Fabrication'],
    model: '/models/cup/cup.glb',
    thumb: '',
  },
  {
    slug: 'fluids-labs',
    title: 'Thermal Fluids Labs',
    context: 'Four experiments, team of 3',
    dates: 'Fall 2025',
    summary: '',
    disciplines: ['Fluid mechanics', 'Experiment design', 'MATLAB'],
    model: '',
    thumb: '',
  },
  {
    slug: 'fdm-testing',
    title: 'FDM Testing',
    context: 'Tensile and torsion studies',
    dates: '2025–26',
    summary: '',
    disciplines: ['Mechanical testing', 'Experiment design', '3D printing'],
    model: '',
    thumb: '',
  },
  {
    slug: 'uva-dine',
    title: 'Green Dining Intern',
    context: 'UVA Dine (Aramark), Operations & Logistics',
    dates: 'Sep 2024 – May 2026',
    summary: '',
    disciplines: ['Event planning', 'Waste audits', 'Sustainability'],
    model: '',
    thumb: '',
  },
  {
    slug: 'orbital-sim',
    title: 'Orbital Mechanics Simulation',
    context: 'Computational methods coursework',
    dates: '2025',
    summary: '',
    disciplines: ['Numerical methods', 'Julia', 'Data visualization'],
    model: '',
    thumb: '/renders/orbital-sim.png',
  },
];
