/*
 * All site content lives here, so new materials only need to change this file.
 * A link that is left out (no href / undefined) is simply not rendered.
 */

export interface WorkItem {
  name: string;
  note: string;
  /** Small purple tag under the card, e.g. where the project started. */
  since?: string;

  /* Shown in the side card that opens on click. Each part appears only when filled in. */
  /** A paragraph or two: what the project is and why it mattered. */
  about?: string;
  /** What you did, one point per line. */
  did?: string[];
  /** Tools, e.g. ['Go', 'PostgreSQL', 'Kafka']. */
  stack?: string[];
}

export interface Team {
  name: string;
  meta: string;
  href?: string;
  /** Company logo, shown next to the cursor while hovering the name. */
  logo?: string;
  /** A line under the company name. */
  note?: string;
  items: WorkItem[];
}

export const profile = {
  shortName: 'Bakar',
  /** Shown in a bubble when hovering the name in the header. */
  nameNote: 'Yeah, not a common one. Turkish, as it seems.',
  /** A friendly line above the title: what this page is for. */
  note: 'Use this page to get to know me before an interview, or just because you’re curious :)',
  title: 'Backend Engineer',
  /** Follows the title on the same line, in a thinner weight. */
  titleArea: 'Fintech & Payments',
  /** Shown in a bubble when hovering this word of the title. */
  titleNote: {
    word: 'Engineer',
    text: 'Someone you can hand any part of the system to,\nfrom the first sketch to the code that runs it.',
  },
  sub: 'Architecture, backend and the whole workflow, end to end.',
  lead: 'I’ve moved to Serbia, and now I’m looking for the next big step: a long-term contract with a US team building something serious. I want to be the person you hand the hardest part of the system to, from the architecture to the code that runs it.',
  /** The header avatar: shown small, grows on hover. */
  photo: '/assets/bakar.jpg',
  location: 'Belgrade, Serbia',
  /**
   * A small map of Europe, shown while hovering the location in the footer, with a pin at `pin` (left %, top %).
   * Drawn once from Natural Earth outlines (public domain); moving means a new map.
   */
  locationMap: { src: '/europe-map.svg', pin: [60.5, 66.5] },

  email: 'bbvtaev@gmail.com',
  phone: { label: '+381 65 3746 170', href: 'tel:+381653746170' },
  telegram: { label: '@bbvtaev', href: 'https://t.me/bbvtaev' },
  github: 'https://github.com/bbvtaev' as string | undefined,
  linkedin: 'https://www.linkedin.com/in/bakar-bataev-4456423a2/' as string | undefined,
  leetcode: 'https://leetcode.com/u/bbvtaev/' as string | undefined,
  /** The LinkedIn hover card. LinkedIn has no public API, so this is copied from the profile: update it by hand. */
  linkedinCard: {
    name: 'Bakar Bataev',
    headline: 'Golang Developer, 3+ years · Fintech & Payments',
    location: 'Belgrade, Serbia',
    connections: '500+',
    places: [
      { name: 'AltPay', logo: '/logos/altpay.svg' },
      { name: 'Moscow Power Engineering Institute', logo: '/logos/mpei.svg' },
    ],
  },
  /** The résumé PDF, in public/. Linked in the header. */
  cv: '/Go_Backend_Engineer.pdf' as string | undefined,
  /** A picture of its page, shown next to the cursor while hovering the link. Remake it when the PDF changes. */
  cvPreview: '/resume-preview.png',
};

export const teams: Team[] = [
  {
    name: 'AltPay',
    href: 'https://altpay.tech',
    logo: '/logos/altpay.svg',
    meta: 'Contract · Aug 2024 – now',
    items: [
      { name: 'Traders platform', note: 'New P2P product' },
      { name: 'Billing', note: 'Redesign and rewrite' },
      { name: 'Export service', note: 'ClickHouse to S3' },
      { name: 'Payment gateway', note: 'Pay-ins and payouts' },
      { name: 'Admin panel', note: 'Internal tools', since: 'Since RedLab · 2023' },
      { name: 'Merchant back office', note: 'For merchants', since: 'Since RedLab · 2023' },
    ],
  },
  {
    name: 'RedLab',
    href: 'https://redlab.dev/',
    logo: '/logos/redlab.svg',
    meta: 'Intern to junior · Apr 2023 – Jul 2024',
    note: 'Started the admin panel and the merchant back office, which I still build at AltPay.',
    items: [],
  },
];

export const product = {
  name: 'Folarch',
  tagline: 'Draw it. Write it.',
  taglineAccent: 'Both stay in step.',
  desc: 'A whiteboard for software architecture where every box is also a line of code. Move a box and the code moves with it; edit the code and the drawing follows. I build it alongside my contract work.',
  url: 'https://folarch.tech',
  urlLabel: 'Open folarch.tech',
  /** Plays next to the cursor while hovering the Folarch card. */
  video: '/folarch.mp4',
};

export const whereabouts = {
  text: 'I work on contract, and nothing holds me in one place. If your team is in the US, I can fly in for a kickoff, spend a few months working from your city, or move for the right long-term role.',
  points: [
    'Contract, full-time or part-time',
    'Remote from Belgrade, on site with you, or relocation',
    'When remote: CET, so my afternoon overlaps your morning',
  ],
};

export const about =
  'Bachelor’s degree in Informatics and Computer Engineering from MPEI, Moscow. Russian is my native language, and I work in English every day. Away from the keyboard I play chess.';
/** The part of `about` that links to the university, with its logo shown next to the cursor on hover. */
export const aboutLink = {
  text: 'Informatics and Computer Engineering from MPEI, Moscow',
  href: 'https://mpei.ru/lang/en/',
  logo: '/logos/mpei.svg',
};
