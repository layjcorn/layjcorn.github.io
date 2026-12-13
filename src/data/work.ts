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
    title: 'Radar-Actuated Mower Guard', org: 'Senior Capstone Design', dates: 'Aug 2025 – May 2026',
    summary: 'Engineered a retrofit safety mechanism for riding mowers to prevent traumatic amputation injuries, adhering to ANSI safety standards. Created a solenoid-actuated guard activated by millimeter-wave radar sensors and microcontrollers, eliminating the need for user input.',
    href: '/projects/mower-guard/', thumb: '/renders/mower-guard.png',
  },
  {
    slug: 'blue-ridge-boost', tier: 1,
    title: 'Engineering Instructor & Technician', org: 'Blue Ridge Boost', dates: 'Oct 2026 – Present',
    summary: 'Diagnose, repair, and maintain rapid prototyping machines (CNC, 3D printers). Program machines using CAD/CAM to create high-fidelity robotics components. Guide students through the engineering design process and teach advanced robotics concepts. Oversee K-12 camp, enforcing safety rules and maintaining an inclusive environment.',
    wip: true,
  },
  {
    slug: 'uva-dine', tier: 1,
    title: 'Green Dining Intern (Operations)', org: 'U.Va. Dine (Aramark)', dates: 'Sep 2024 – May 2026',
    summary: 'Managed asset logistics in 3 dining locations, tracking 5,000+ reusable units to minimize waste. Ran weekly quantitative waste audits (100+ lbs of samples) to identify supply chain inefficiencies and inform procurement decisions.',
    wip: true,
  },
  {
    slug: 'smart-faucet', tier: 2,
    title: 'Hands-Free Faucet Valve', org: 'Mechatronics', dates: 'Jan 2026 – May 2026',
    summary: 'Opens when a hand is under the tap and closes when it leaves.',
    href: '/projects/smart-faucet/',
  },
  {
    slug: 'arcade-game', tier: 2,
    title: 'Romance of Three Kingdoms', org: 'Mechatronics', dates: 'Jan 2026 – May 2026',
    summary: 'In this game, the two players must defend the lamps from incoming Wei soldiers. The game functions similar to whack-a-mole.',
    href: '/projects/arcade-game/',
  },
  {
    slug: 'jsf-website', tier: 3,
    title: 'Website Technical Updates', org: 'Jefferson School Foundation', dates: 'Oct 2026 – Present',
    summary: 'Overhauling and modernizing the foundation’s website as part of a volunteer technical-updates project, saving an estimated $3,757.',
    href: 'https://jeffersonschoolfoundation.org/',
  },
  {
    slug: 'insulated-cup', tier: 2,
    title: 'Insulated Cup Design', org: 'Heat and Mass Transfer', dates: 'Jan 2026 – Apr 2026',
    summary: '',
    href: '/projects/insulated-cup/',
  },
  {
    slug: 'fluids-labs', tier: 2,
    title: 'Thermal Fluids Labs', org: 'Thermal Fluids Laboratory', dates: 'Aug 2025 – Dec 2025',
    summary: '',
    href: '/projects/fluids-labs/',
  },
  {
    slug: 'fdm-testing', tier: 3,
    title: 'FDM Testing', org: 'Mechanical Engineering Lab', dates: 'Jan 2025 – May 2026',
    summary: '',
    href: '/projects/fdm-testing/',
  },
  {
    slug: 'orbital-sim', tier: 3,
    title: 'Orbital Mechanics Simulation', org: 'Computational Methods', dates: 'Jan 2025 – Apr 2025',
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
