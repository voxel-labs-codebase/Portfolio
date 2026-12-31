/** Single source for the service list, so Home and About describe services the same way. */
export type Service = { key: 'robotics' | 'ml' | 'vision' | 'edge'; title: string; desc: string };

export const SERVICES: Service[] = [
  {
    key: 'vision',
    title: 'Computer vision',
    desc: 'Defect detection, object counting and visual inspection on production lines, running on edge hardware next to the camera.',
  },
  {
    key: 'robotics',
    title: 'Robotics',
    desc: 'Autonomous mobile robots and robot arm cells: embedded control, SLAM navigation, motion planning and ROS 2 integration.',
  },
  {
    key: 'ml',
    title: 'Machine learning',
    desc: 'Models trained on your data for forecasting, anomaly detection and retrieval, with the pipeline to retrain and monitor them.',
  },
  {
    key: 'edge',
    title: 'IoT & edge AI',
    desc: 'Sensors, gateways and on-device inference that connect machines to dashboards and alerts without a round trip to the cloud.',
  },
];

/** How an engagement runs, shown on About. */
export const ENGAGEMENT = [
  {
    step: '01',
    title: 'Discovery',
    duration: 'Free, 30 minutes',
    desc: 'We look at the process, the data you already have and what a good result is worth. You get a straight answer on feasibility.',
  },
  {
    step: '02',
    title: 'Proof of concept',
    duration: '2 to 4 weeks',
    desc: 'A working prototype on your own images or data, with measured accuracy and a fixed price agreed up front.',
  },
  {
    step: '03',
    title: 'Pilot',
    duration: '1 to 3 months',
    desc: 'The system runs on one line or site under real conditions. We tune it against the targets agreed in the proof of concept.',
  },
  {
    step: '04',
    title: 'Deployment & support',
    duration: 'Ongoing',
    desc: 'Roll-out to further sites, operator training, monitoring and model updates under a support agreement.',
  },
];
