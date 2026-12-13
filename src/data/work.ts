// Everything shown in the homepage work list, projects and jobs together.
// tier 1 = featured, 2 = the four promoted project buttons, 3 = smaller work.
// Order within a tier is the order on the page. Leave `summary` empty until
// Richard supplies it. `wip: true` = its page isn't finished yet: the entry
// links to a placeholder at /projects/<slug>/ (src/pages/projects/[slug].astro).
// When the real page ships, add `href` and delete `wip`.
export type Work = {
  slug: string;
  tier: 1 | 2 | 3;
  title: string;
  org: string;
  dates: string;
  summary: string;
  href?: string;   // own page, when it exists
  thumb?: string;  // render or photo in /public
  wip?: boolean;   // page still being made: links to the placeholder
};

export const work: Work[] = [
  {
    slug: 'mower-guard', tier: 1,
    title: 'Radar-Actuated Mower Guard', org: 'Senior capstone, UVA', dates: '2025–26',
    summary: 'A retrofit blade guard for riding mowers that drops in 46 ms when mmWave radar sees a person, with no input from the operator. Prototype built for under 20% of the mower’s cost.',
    href: '/projects/mower-guard/', thumb: '/renders/mower-guard.png',
  },
  {
    slug: 'blue-ridge-boost', tier: 1,
    title: 'Machine Technician & Robotics Instructor', org: 'Blue Ridge Boost', dates: 'Oct 2026 – now',
    summary: 'Diagnose, repair and maintain the shop’s rapid prototyping machines, including CNC and 3D printers. Program the machines through CAD/CAM to produce robotics components for students.',
    wip: true,
  },
  {
    slug: 'uva-dine', tier: 1,
    title: 'Green Dining Intern, Operations & Logistics', org: 'UVA Dine (Aramark)', dates: 'Sep 2024 – May 2026',
    summary: 'Tracked 5,000+ reusable units across three dining locations. Ran weekly waste audits (100+ lb of samples) that informed procurement, and helped bring in a new asset-tracking system.',
    href: '/projects/uva-dine/',
  },
  {
    slug: 'smart-faucet', tier: 2,
    title: 'Hands-Free Faucet Valve', org: 'Propeller 2 build', dates: 'Spring 2026',
    summary: 'Opens when a hand is under the tap and closes when it leaves.',
    href: '/projects/smart-faucet/',
  },
  {
    slug: 'arcade-game', tier: 2,
    title: 'Romance of Three Kingdoms', org: 'Propeller 2 build, team of 2', dates: 'Spring 2026',
    summary: 'In this game, the two players must defend the lamps from incoming Wei soldiers. The game functions similar to whack-a-mole.',
    href: '/projects/arcade-game/',
  },
  {
    slug: 'jsf-website', tier: 3,
    title: 'Website Technical Updates (volunteer)', org: 'Jefferson School Foundation', dates: 'Oct 2026 – now',
    summary: 'Overhauling and modernizing the foundation’s website, saving it an estimated $3,757.',
    href: 'https://jeffersonschoolfoundation.org/',
  },
  {
    slug: 'insulated-cup', tier: 2,
    title: 'Insulated Cup Design', org: 'Team Echo, team of six', dates: 'Spring 2026',
    summary: '',
    href: '/projects/insulated-cup/',
  },
  {
    slug: 'fluids-labs', tier: 2,
    title: 'Thermal Fluids Labs', org: 'Four experiments, team of 3', dates: 'Fall 2025',
    summary: '',
    href: '/projects/fluids-labs/',
  },
  {
    slug: 'fdm-testing', tier: 3,
    title: 'FDM Testing', org: 'Tensile and torsion studies', dates: 'Spring 2025 – Spring 2026',
    summary: '',
    href: '/projects/fdm-testing/',
  },
  {
    slug: 'orbital-sim', tier: 3,
    title: 'Orbital Mechanics Simulation', org: 'Computational methods coursework', dates: '2025',
    summary: '',
    href: '/projects/orbital-sim/', thumb: '/renders/orbital-sim.png',
  },
  {
    slug: 'cavalier-daily', tier: 3,
    title: 'Staff Writer, Arts & Entertainment', org: 'The Cavalier Daily', dates: 'Feb 2025 – May 2026',
    summary: 'Pitched, researched and wrote analytical articles on deadline.',
    href: 'https://www.cavalierdaily.com/staff/richard-townsley',
  },
];
