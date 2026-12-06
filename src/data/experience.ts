// Experience, newest first. `isNew: true` adds a revision mark.
export type Role = {
  dates: string;
  title: string;
  org: string;
  place?: string;
  points: string[];
  link?: { href: string; label: string };
  isNew?: boolean;
};

export const experience: Role[] = [
  {
    dates: 'Oct 2026 – now',
    title: 'Machine Technician & Robotics Instructor',
    org: 'Blue Ridge Boost',
    place: 'Charlottesville, VA',
    points: [
      'Diagnose, repair and maintain the shop’s rapid prototyping machines, including CNC and 3D printers.',
      'Program the machines through CAD/CAM to produce robotics components for students.',
    ],
    isNew: true,
  },
  {
    dates: 'Oct 2026 – now',
    title: 'Website Technical Updates (volunteer)',
    org: 'Jefferson School Foundation',
    place: 'Charlottesville, VA',
    points: ['Overhauling and modernizing the foundation’s website, saving it an estimated $3,757.'],
    isNew: true,
  },
  {
    dates: 'Aug 2025 – May 2026',
    title: 'Senior Capstone: Radar-Actuated Mower Guard',
    org: 'University of Virginia',
    points: [
      'Designed the mechanical assemblies in SOLIDWORKS and led rapid prototyping on a team of eight.',
      'Tested a working prototype that deploys without operator input, at under 20% of mower cost.',
    ],
    link: { href: '/projects/mower-guard/', label: 'Project sheet' },
  },
  {
    dates: 'Sep 2024 – May 2026',
    title: 'Green Dining Intern, Operations & Logistics',
    org: 'UVA Dine (Aramark)',
    place: 'Charlottesville, VA',
    points: [
      'Tracked 5,000+ reusable units across three dining locations.',
      'Ran weekly waste audits (100+ lb of samples) that informed procurement, and helped bring in a new asset-tracking system.',
    ],
  },
  {
    dates: 'Jan 2025 – May 2026',
    title: 'Reusable To-Go Program Ambassador',
    org: 'UVA Dine',
    points: [
      'Tested container materials for impact and heat degradation.',
      'Built life-cycle cost models in Julia and surveyed 50+ students to shape the program.',
    ],
  },
  {
    dates: 'Feb 2025 – May 2026',
    title: 'Staff Writer, Arts & Entertainment',
    org: 'The Cavalier Daily',
    points: ['Pitched, researched and wrote analytical articles on deadline.'],
    link: { href: 'https://www.cavalierdaily.com/staff/richard-townsley', label: 'Staff page' },
  },
];

export const education = {
  degree: 'B.S. Mechanical Engineering',
  school: 'University of Virginia',
  date: 'May 2026',
  coursework: ['Mechatronics', 'Computational Methods', 'Machine Elements & Fatigue Design', 'Strength of Materials', 'Heat Transfer', 'Fluid Mechanics', 'CAD'],
};
