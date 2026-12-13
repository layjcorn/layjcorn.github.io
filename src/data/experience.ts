// Experience, newest first. `link` makes the role's title a link.
export type Role = {
  dates: string;
  title: string;
  org: string;
  place?: string;
  points: string[];
  link?: { href: string };
};

export const experience: Role[] = [
  {
    dates: 'Oct 2026 – Present',
    title: 'Engineering Instructor & Technician',
    org: 'Blue Ridge Boost',
    place: 'Charlottesville, VA',
    points: [
      'Diagnose, repair, and maintain rapid prototyping machines (CNC, 3D printers).',
      'Program machines using CAD/CAM to create high-fidelity robotics components.',
      'Guide students through the engineering design process and teach advanced robotics concepts.',
      'Oversee K-12 camp, enforcing safety rules and maintaining an inclusive environment.',
    ],
  },
  {
    dates: 'Oct 2026 – Present',
    title: 'Website Technical Updates',
    org: 'Jefferson School Foundation',
    points: ['Overhauling and modernizing the foundation’s website as part of a volunteer technical-updates project, saving an estimated $3,757.'],
    link: { href: 'https://jeffersonschoolfoundation.org/' },
  },
  {
    dates: 'Aug 2025 – May 2026',
    title: 'Radar-Actuated Mower Blade Guard',
    org: 'Senior Capstone Design',
    points: [
      'Designed mechanical assemblies in SOLIDWORKS and led rapid prototyping of components on a team of eight.',
      'Fabricated and tested a functional, cost-effective prototype (<20% of mower cost).',
    ],
    link: { href: '/projects/mower-guard/' },
  },
  {
    dates: 'Sep 2024 – May 2026',
    title: 'Green Dining Intern (Operations)',
    org: 'University of Virginia (Aramark, U.Va. Dine)',
    place: 'Charlottesville, VA',
    points: [
      'Managed asset logistics in 3 dining locations, tracking 5,000+ reusable units to minimize waste.',
      'Coordinated with facilities management and external vendors to integrate a new asset-tracking system.',
      'Ran weekly quantitative waste audits (100+ lbs of samples) to identify supply chain inefficiencies and inform procurement decisions.',
    ],
  },
  {
    dates: 'Jan 2025 – May 2026',
    title: 'Reusable To-Go Program Ambassador',
    org: 'U.Va. Dine',
    points: [
      'Evaluated container materials to gauge integrity and resistance to impact/heat degradation.',
      'Developed life-cycle cost models in Julia to forecast waste reduction and financial impact.',
      'Surveyed 50+ students about check-out logistics and structural integrity.',
    ],
  },
  {
    dates: 'Feb 2025 – May 2026',
    title: 'Staff Writer, Arts & Entertainment',
    org: 'The Cavalier Daily',
    place: 'Charlottesville, VA',
    points: [
      'Independently pitched and authored analytical articles under strict deadlines.',
      'Researched and interviewed local artists to produce community-focused content.',
    ],
    link: { href: 'https://www.cavalierdaily.com/staff/richard-townsley' },
  },
];

export const education = {
  degree: 'B.S. Mechanical Engineering',
  school: 'University of Virginia',
  date: 'May 2026',
  coursework: ['Mechatronics', 'Computational Methods', 'Machine Elements & Fatigue Design', 'Strength of Materials', 'Heat Transfer', 'Fluid Mechanics', 'CAD'],
};
