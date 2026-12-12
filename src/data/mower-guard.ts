// Mower guard page content. Every sentence, figure and caption is quoted
// verbatim from the team's final report (April 28, 2026). Do not paraphrase.
export type Block =
  | { t: 'p'; text: string }
  | { t: 'fig'; src: string; caption: string }
  | { t: 'specs' }
  | { t: 'times' }
  | { t: 'diagram' };

export type Part = { id: string; title: string; blocks: Block[] };
export type Chapter = { id: string; num: string; title: string; parts: Part[] };

export const specs = [
  'Design entirely prevents 100% of user contact with the cutting instrument of the lawn mower to avoid injury in optimal conditions.',
  'Must not destroy lawn mower when activated and must be reusable and resettable.',
  'Must be activated from start-up to shut-down.',
  'Does not impact operation, maneuverability, or effectiveness of the lawn mower.',
  'Does not require extra input from the users such as new buttons, options, features, etc.',
  'Electrically and mechanically robust enough for typical industry standard lawn mowing conditions, including wet grass. Must last a typical lawn mower life cycle of 5-15 years.',
  'Must not make maintenance considerably more difficult, complex, or time consuming compared to original maintenance.',
  'Does not cost more than 20% of the average riding mower price of $3,940.',
  'The average person should be able to maintain lawn mower system using simple manual tools and readily available parts.',
  'Must be biased towards false positives but must not trigger incorrectly more than two times per hour.',
];

export const times = [
  { label: 'Detection time', value: '238 ms ± 10 ms' },
  { label: 'Drop time', value: '46 ms ± 7.07 ms' },
  { label: 'Total time', value: '284 ms ± 7.07 ms' },
];

export const figs = {
  assembly: { src: '/images/mower-guard/assembly-drawing.png', caption: 'Figure A-1. Assembly Drawing' },
  fea: { src: '/images/mower-guard/guard-deflection.png', caption: 'Figure 3. Deflection of guard under dynamic impact' },
  electronics: { src: '/images/mower-guard/electronics-overview.jpg', caption: 'Figure C-5. Electronics and Sensing System Overview' },
};

export const chapters: Chapter[] = [
  {
    id: 'problem', num: '01', title: 'The problem',
    parts: [
      { id: 'why', title: 'Why', blocks: [
        { t: 'p', text: 'Lawnmower-related injuries are the third leading cause of traumatic amputation among children. An estimated 9,000 pediatric injuries are reported annually. Riding lawnmowers are responsible for 76.1% of these injuries.' },
        { t: 'p', text: 'Our primary concern is reducing injuries resulting from ride-over accidents where a bystander ends up underneath the mower and is injured by the blades.' },
      ] },
      { id: 'requirements', title: 'Requirements', blocks: [
        { t: 'p', text: 'The team also collectively produced ten key specifications that allowed us to score each idea with an objective lens.' },
        { t: 'specs' },
      ] },
      { id: 'concept', title: 'Concept selection', blocks: [
        { t: 'p', text: 'In the ideation stage, the team decided to individually produce ten ideas each to tackle the issue of lawnmower blade injury prevention.' },
        { t: 'p', text: 'Ultimately, after scoring, the team picked the “Trapdoor” idea as the most feasible design as it ranked amongst the highest in both technical feasibility and ease of manufacturing. Additionally, this design was scored as being the most impactful and the largest improvement over the control.' },
      ] },
    ],
  },
  {
    id: 'design', num: '02', title: 'The design',
    parts: [
      { id: 'overview', title: 'How it works', blocks: [
        { t: 'p', text: 'The core mechanisms can be categorized into five systems: a wheeled base, track and guard, release, retraction, and a sensor.' },
        { t: 'p', text: 'When the millimeter wave (mmWave) sensor detects an object, the electronic rotary release activates and allows the guard to travel down the rails until it contacts the ground. After ensuring the mower is clear of obstructions, the guard can then be retracted to its original position with a stepper motor and ball screw assembly which pulls the guard up until the latch engages and then moves out of the way to resume operation.' },
        { t: 'fig', ...figs.assembly },
      ] },
      { id: 'base', title: 'Wheeled base', blocks: [
        { t: 'p', text: 'To emulate the geometry of a lawn mower blade housing and the movement of a lawn mower, we designed a 30”×30”×5” box, with 2x4s for inner reinforcement and four caster wheels at the bottom.' },
        { t: 'p', text: 'Fastened together using wood screws, the sides and top of the base were initially made of 1/8” plywood. This material was not structurally sound and could cause alignment and bowing issues during assembly. We opted to completely remake the box with ¾” MDF wood to ensure structural integrity.' },
        { t: 'p', text: 'We constructed a 5-inch tall, wheeled box with 30-inch sides to represent the mower and to serve as a mounting surface for other system components.' },
      ] },
      { id: 'guard', title: 'Guard and rails', blocks: [
        { t: 'p', text: 'Our initial plan was to make our guard out of aluminum, but we eventually opted to use polycarbonate. This was for demonstration purposes, as the material’s transparency allows viewers to see the rail system behind the guard.' },
        { t: 'p', text: 'The polycarbonate was cut to 30”x5” to match the dimensions of the front of our base. We chose a thickness of 1/8” for our demonstration as it was cheap and a common size.' },
        { t: 'p', text: 'The team first chose to calculate the force produced by an adult kick. We further applied a dynamic load factor of 2.0, giving a peak force of 1143N. The max deflection was 3.8mm for a ¼” aluminum guard, which is the best material for the environment as it resists rust and is fairly lightweight.' },
        { t: 'p', text: 'While our polycarbonate example is not strong enough to resist a kick, it was quite strong enough at full speed drop tests against a concrete floor, which is harsher than the typical use case on grass, and thus we feel confident that an aluminum guard would be more than sufficient for typical use.' },
        { t: 'fig', ...figs.fea },
        { t: 'p', text: 'To control the vertical movement of the guard, we opted to use a linear rail system. We chose 7mm rails and corresponding ball-bearing carriages because they were the cheapest options we could find and were designed for low friction.' },
        { t: 'p', text: 'The small size of the rails and carriages did lead to issues with alignment. Both the rails and carriages used M2 screws, and the alignment of these parts was critical because if the rails were not placed perfectly vertically and if the carriages were not perfectly aligned with the rails, it could prevent the guard from falling at its maximum speed.' },
        { t: 'p', text: 'In a typical lawn mowing situation, the guard will be stopped by the guard hitting the ground. However, if the lawn mower is not mowing on a flat surface and there is a large drop in elevation at the front of the lawn mower, there could be a risk of the guard sliding off the rails entirely. Stops were added to the bottom of each of the rails to prevent this.' },
      ] },
      { id: 'release', title: 'Release', blocks: [
        { t: 'p', text: 'The release system consists of three primary components: the latch, the hook, and the spring. For the latch mechanism, an electronic rotary latch was selected due to its ability to resist vibrations compared to linear latches.' },
        { t: 'p', text: 'To ensure proper operation, the latch must release the guard quickly enough for full deployment fast enough to block a human limb. We decided on a 1m detection radius with an individual traveling at 3.5m/s, representing a person walking quickly toward a mower also being pushed quickly. Since t = d/v, this gives a total response time of 285ms.' },
        { t: 'p', text: 'The rotary latch we decided on is solenoid driven from ATOPLEE, which can be activated electronically and releases nearly instantly. Along with this, this model is cheap, ~$16 per unit and able to withstand the 23.22N of net force applied from the guard and springs pushing down on it.' },
        { t: 'p', text: 'For the spring component, compression springs were selected since they can reliably store the required potential energy and deliver the necessary downward force to deploy the guard within the required time.' },
        { t: 'p', text: 'After receiving the initial springs, we determined that the springs were excessively stiff and would exceed the torque capacity of the retraction motor when resetting the guard and cause significant deflection of the guard.' },
        { t: 'p', text: 'The calculations were subsequently revised using updated loading conditions and using a more accurate calculation method treating the spring as a harmonic oscillator, yielding a new allowable maximum spring force of 55.7N split between two springs, and an estimated drop time of 31.7ms.' },
      ] },
      { id: 'retraction', title: 'Retraction', blocks: [
        { t: 'p', text: 'Upon the deployment of the spring, a mechanism is required to reset the guard. Given the need to overcome spring force and our desire to make the design as convenient as possible for the user, an automatic method was devised. This mechanism consisted of a stepper motor, a ball screw, a nut, and a linkage to connect to the guard.' },
        { t: 'p', text: 'Upon activation of a button, the motor spins the nut vertically upwards, contacting the linkage, which pulls the guard up until the latch clicks into place.' },
        { t: 'p', text: 'A limit switch was glued to the top of the latch such that the U-bolt at the top of the guard will contact the switch after it is latched. At this point, the limit switch closes a circuit which the ESP32 detects, and a signal is sent to the motor to reverse direction. The nut then is lowered out of the way of the guard, just below the stops, ensuring it will not interfere with the release mechanism.' },
        { t: 'p', text: 'The stepper motor is a NEMA 17 with 42N*cm of torque run at its maximum 24V, and was chosen for precise positional control, high torque at low speeds without needing gear reductions, and low cost. By default, the motor uses StealthChop, which reduces the noise produced, but also limits the torque. Through the UART interface, we disabled this, enabling SpreadCycle instead to achieve better torque and finer stepping.' },
        { t: 'p', text: 'While our initial design had the motor mounted centrally, ultimately this would have made the latch hold the guard asymmetrically, causing it to tilt and release unevenly. We were unable to fit both the motor and the latch in the same vertical line at the center of the guard. Therefore, the motor was mounted off-center as close as possible to the latch, and a 3D printed linkage arm bolted through the guard with an arm extending to the nut. While this method did tug up the guard, it produced a significant moment, causing the guard to jam on the way up and over-compress the spring on the right side.' },
      ] },
    ],
  },
  {
    id: 'electronics', num: '03', title: 'Electronics & sensing',
    parts: [
      { id: 'sensing', title: 'Sensing', blocks: [
        { t: 'p', text: 'The final sensing system consists of a 24GHz mmWave radar sensor and an MPU-6050 IMU, both integrated with an ESP32 microcontroller.' },
        { t: 'p', text: 'A valid detection occurs when a target is within the range, moving toward the mower, and has sufficient energy to exceed the designed detection thresholds of 1.45m from the sensor (1.0m from the guard), a velocity threshold of 0.15m/s toward the mower, and an energy threshold of 50,000. A Kalman filter is applied to the data gathered by the IMU to estimate the velocity of the mower, which is then used to calculate the true velocity of the detected object.' },
      ] },
      { id: 'power', title: 'Power and control', blocks: [
        { t: 'p', text: 'All electronics are powered from a single 12V battery using buck and boost converters to supply the required voltages.' },
        { t: 'p', text: 'The ESP32 microcontroller allows Bluetooth connection using BLE and an app called nRF Connect, allowing the guard to be reset from a phone.' },
        { t: 'diagram' },
        { t: 'fig', ...figs.electronics },
      ] },
    ],
  },
  {
    id: 'results', num: '04', title: 'Results',
    parts: [
      { id: 'testing', title: 'Testing', blocks: [
        { t: 'times' },
        { t: 'p', text: 'Next, we evaluated our device in different scenarios a lawn mower could face to see if the guard dropped when we wanted it to and did not drop when we did not want it to.' },
        { t: 'p', text: 'In the first scenario, we had a person stand still while the lawn mower moved toward them, and in the second scenario, a person moved toward the lawn mower while the lawn mower remained still. We ran five trials of each scenario, and the guard correctly dropped every single time.' },
        { t: 'p', text: 'One of our specifications was that we wanted this device to be biased towards false positives, so although it is not working exactly how we expected it to, it is erring on the side of safety, which still meets the intent of our project.' },
      ] },
      { id: 'cost', title: 'Cost', blocks: [
        { t: 'p', text: 'The prototype also proved to be highly cost-effective, costing less than $600 to produce. This is well below 20% the cost of an average riding mower ($3,940).' },
      ] },
      { id: 'future', title: 'Future work', blocks: [
        { t: 'p', text: 'The racking issue could be solved by using two motors for symmetrical load distribution or adding a third rail for alignment. Other future work includes incorporating a multi-sensor system to increase detection coverage on all sides and ensure better sensor reliability.' },
      ] },
    ],
  },
];
