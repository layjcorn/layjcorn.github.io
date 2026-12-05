// Skills, grouped. `proof` links a skill to where it was used.
export type Skill = { name: string; proof?: string };
export const skills: { group: string; items: Skill[] }[] = [
  {
    group: 'Design & modeling',
    items: [
      { name: 'SOLIDWORKS (CSWA certified)', proof: '/projects/mower-guard/' },
      { name: 'AutoCAD' },
      { name: 'GD&T and technical drawings', proof: '/documents/Townsley_Richard_TechnicalReport.pdf' },
    ],
  },
  {
    group: 'Fabrication',
    items: [
      { name: 'Lathe, mill, drill press, bandsaw', proof: '/projects/mower-guard/#mechanical' },
      { name: 'CNC and CAM programming' },
      { name: '3D printing and rapid prototyping', proof: '/projects/mower-guard/#mechanical' },
    ],
  },
  {
    group: 'Electronics & controls',
    items: [
      { name: 'ESP32 and sensor integration', proof: '/projects/mower-guard/#electronics' },
      { name: 'Propeller 2 (Spin2), multi-core', proof: '/projects/mechatronics/' },
      { name: 'Stepper and servo motor control', proof: '/projects/mechatronics/#cam' },
    ],
  },
  {
    group: 'Analysis & software',
    items: [
      { name: 'Julia and MATLAB', proof: '/projects/orbital-sim/' },
      { name: 'Numerical methods', proof: '/projects/orbital-sim/#benchmark' },
      { name: 'JavaScript, HTML, CSS', proof: 'https://github.com/layjcorn/layjcorn.github.io' },
    ],
  },
];
