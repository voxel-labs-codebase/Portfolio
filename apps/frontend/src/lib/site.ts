/**
 * Company details shown across the site. Edit this file (or the env vars noted
 * below) to update contact info, team bios, testimonials and so on.
 * Optional fields left empty are simply not rendered, so nothing placeholder-y ships.
 */

const trimSlash = (s: string) => s.replace(/\/+$/, '');

/** Canonical site URL. Set NEXT_PUBLIC_SITE_URL to the custom domain once it is live. */
export const SITE_URL = trimSlash(
  process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '') ||
    'https://voxel-labs-portfolio.bus-tracker-app.workers.dev',
);

export const SITE = {
  name: 'Senvis Labs',
  tagline: 'Computer vision, robotics and edge AI for industry',
  description:
    'Senvis Labs builds computer vision, robotics and edge AI systems for manufacturers, FMCG producers and warehouses: from a 2 to 4 week proof of concept to a supported production deployment.',
  /** Public contact address. Switch to an address on the company domain once it exists. */
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'voxellabs.info@gmail.com',
  phone: { display: '+94 70 646 5898', href: 'tel:+94706465898' },
  /** City shown in the footer; `address` is the full registered address (optional). */
  city: 'Colombo, Sri Lanka',
  address: '',
  /** Company registration number, e.g. 'PV 00123456' (optional). */
  registrationNumber: '',
  /** Scheduling link for the feasibility call (Calendly, Cal.com...). Empty = the CTA goes to the contact form. */
  bookingUrl: process.env.NEXT_PUBLIC_BOOKING_URL || '',
  social: {
    linkedin: 'https://www.linkedin.com/company/voxel-labs-innovations/',
    github: '', // e.g. 'https://github.com/your-org'
  },
  /** Industries we serve, used in copy and metadata. */
  industries: ['Manufacturing', 'FMCG & packaging', 'Warehousing & logistics'],
};

export type TeamMember = {
  name: string;
  image: string;
  role: string;
  /** Two lines: specialty plus credentials (degree, publications, past companies). */
  bio?: string;
  linkedin?: string;
};

// TODO(content): give each founder a distinct role, a 2-line bio and a LinkedIn URL.
export const TEAM: TeamMember[] = [
  { name: 'Ravindu Rashmika', image: '/team/Ravindu_Rashmika.png', role: 'Co-founder', bio: '', linkedin: '' },
  { name: 'Ravindu Malshan', image: '/team/Ravindu_malshan.png', role: 'Co-founder', bio: '', linkedin: '' },
  { name: 'Rivindu Vinsara', image: '/team/Rivindu_Vinsara.png', role: 'Co-founder', bio: '', linkedin: '' },
  { name: 'Piumal Nipun', image: '/team/Piumal_Nipun.png', role: 'Co-founder', bio: '', linkedin: '' },
];

/** Shown under the team when a member has no bio of their own. */
export const TEAM_CREDENTIAL = 'Electronic & Telecommunication Engineer';

/**
 * Moving quotes on the Home page, shown only until the first testimonial is published.
 * The first half fills the top row, the second half the bottom row.
 * TODO(content): check each quote's wording against its source before launch.
 */
export const INDUSTRY_QUOTES: { quote: string; name: string; role: string }[] = [
  {
    quote: 'The next wave of AI is physical AI. AI that understands the laws of physics, AI that can work among us.',
    name: 'Jensen Huang',
    role: 'Founder and CEO, NVIDIA',
  },
  {
    quote: 'Though less visible, much of the impact of machine learning will be of this type: quietly but meaningfully improving core operations.',
    name: 'Jeff Bezos',
    role: 'Founder, Amazon',
  },
  {
    quote: 'Design is not just what it looks like and feels like. Design is how it works.',
    name: 'Steve Jobs',
    role: 'Co-founder, Apple',
  },
  {
    quote: 'AI is the new electricity.',
    name: 'Andrew Ng',
    role: 'Founder, Landing AI',
  },
  {
    quote: 'Our industry does not respect tradition. It only respects innovation.',
    name: 'Satya Nadella',
    role: 'Chairman and CEO, Microsoft',
  },
];
