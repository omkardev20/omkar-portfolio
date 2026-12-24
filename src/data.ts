export const profile = {
  name: 'Omkar Swami',
  role: 'Full Stack Developer',
  location: 'Mumbai, India',
  email: 'omkarswami0420@gmail.com',
  phone: '+91 9167955436',
  phoneHref: 'tel:+919167955436',
  github: 'https://github.com/omkarswami20',
  linkedin: 'https://linkedin.com/in/omkarswami20',
  resume: '/OmkarSwami-Resume.pdf',
  summary:
    'Full stack developer in Mumbai. I was an Associate Software Intern at TechStalwarts from June 2025 to September 2025, then continued as Associate Software Engineer from October 2025. I shipped React and React Native features for inXits through August 2026, and I work on the Fastify migration for the staffing platform.',
}

export const navItems = [
  { id: 'work', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'stack', label: 'Stack' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
] as const

export const stats = [
  { value: '468', label: 'Vitest tests on the Fastify migration' },
  { value: '9-role', label: 'RBAC ported and checked for parity' },
  { value: '10+', label: 'UAT and production defects closed' },
]

export type ProjectLink = {
  label: string
  href: string
}

export type Project = {
  id: string
  index: string
  name: string
  kicker: string
  status: 'Live work' | 'Shipped' | 'In progress' | 'Built'
  summary: string
  details: string[]
  stack: string[]
  links: ProjectLink[]
}

export const featuredProjects: Project[] = [
  {
    id: 'vistora',
    index: '01',
    name: 'Vistora',
    kicker: 'Property rental platform',
    status: 'Shipped',
    summary:
      'A Fastify 5 API and a React client. Login is OTP, then MPIN. A refresh token works once, and reuse kills every session.',
    details: [
      'OTP and MPIN login, with MPINs stored as bcrypt hashes.',
      '15-minute access tokens and single-use refresh tokens saved as SHA-256 hashes.',
      'RTK Query silent refresh, multi-tab token sync, and an MPIN screen lock.',
      '37 API tests that run without a database, plus Zod and OpenAPI docs.',
    ],
    stack: ['React', 'TypeScript', 'Fastify 5', 'PostgreSQL', 'JWT'],
    links: [
      { label: 'API repo', href: 'https://github.com/omkarswami20/Vistora-API' },
      { label: 'Web repo', href: 'https://github.com/omkarswami20/vistora-web' },
    ],
  },
  {
    id: 'slotsync',
    index: '02',
    name: 'SlotSync',
    kicker: 'Consultant booking platform',
    status: 'In progress',
    summary:
      'Customers book a free hour. Consultants publish weekly hours in their own time zone. The database refuses a double booking.',
    details: [
      'Express 5 and TypeScript, Argon2id passwords, and cookie sessions.',
      'Only a SHA-256 hash of the session token is stored.',
      'Customer, consultant, and admin roles, with admin approval.',
      'Two requests for one slot return one 201 and one 409.',
    ],
    stack: ['Express 5', 'TypeScript', 'libSQL', 'React', 'Vitest'],
    links: [
      { label: 'API repo', href: 'https://github.com/omkarswami20/SlotSyncAPI' },
      { label: 'Web repo', href: 'https://github.com/omkarswami20/slotsyncWeb' },
    ],
  },
  {
    id: 'crackit',
    index: '03',
    name: 'Crackit',
    kicker: 'Interview practice, by writing the code',
    status: 'In progress',
    summary:
      'Write the function, run the tests, then check the concept. The React UI stays thin. Grading lives in the Fastify API.',
    details: [
      'In-browser editor with visible tests in a Web Worker.',
      'Submit grades hidden tests on the server.',
      'Progress, streaks, and spaced repetition.',
      '513 questions across 12 tracks, including cloud and Linux.',
    ],
    stack: ['Fastify 5', 'React', 'Turso', 'CodeMirror', 'JWT'],
    links: [
      { label: 'API repo', href: 'https://github.com/omkarswami20/Crackit' },
      { label: 'Web repo', href: 'https://github.com/omkarswami20/crackit-web' },
      { label: 'Live UI', href: 'https://crackit-web-alpha.vercel.app' },
    ],
  },
  {
    id: 'nexashop',
    index: '04',
    name: 'NexaShop',
    kicker: 'Spring Boot commerce',
    status: 'Built',
    summary:
      'A multi-role shop. Customers buy, sellers list products, and admins verify sellers. The API is Spring Boot. The storefront is React.',
    details: [
      'Spring Boot 3.4 and Java 21, with Spring Security and JWT access plus refresh tokens.',
      'MySQL and JPA for catalog, cart, checkout, orders, addresses, and seller verification.',
      'Redis, mail, and OTP flows, plus OpenAPI docs for the API.',
      'React 19 storefront with MUI, Redux Toolkit, and separate customer, seller, and admin screens.',
    ],
    stack: ['Java 21', 'Spring Boot', 'Spring Security', 'MySQL', 'Redis', 'React'],
    links: [{ label: 'Repository', href: 'https://github.com/omkarswami20/nexxa' }],
  },
]

export const moreProjects: Project[] = [
  {
    id: 'mealsync',
    index: '05',
    name: 'MealSync',
    kicker: 'Meal planning and live order updates',
    status: 'Shipped',
    summary: 'React + Fastify, with live order updates.',
    details: [
      'React, Vite, Redux Toolkit, and RTK Query.',
      'Fastify API with WebSocket updates for order status.',
    ],
    stack: ['React', 'Fastify', 'WebSockets', 'RTK Query'],
    links: [
      { label: 'Repo', href: 'https://github.com/omkarswami20/mealsync' },
      { label: 'Live', href: 'https://mealsync-red.vercel.app' },
    ],
  },
  {
    id: 'notiflow',
    index: '06',
    name: 'Notiflow',
    kicker: 'Notification service',
    status: 'In progress',
    summary: 'Fastify, PostgreSQL, and Redis.',
    details: ['Fastify, PostgreSQL, and Redis.', 'Still in progress.'],
    stack: ['TypeScript', 'Fastify', 'PostgreSQL', 'Redis'],
    links: [{ label: 'Repo', href: 'https://github.com/omkarswami20/notiflow' }],
  },
  {
    id: 'vaultify',
    index: '07',
    name: 'Vaultify',
    kicker: 'Document upload and verification',
    status: 'Shipped',
    summary: 'Document upload and verification.',
    details: ['Document upload and verification flow.'],
    stack: ['JavaScript', 'Node.js', 'React'],
    links: [{ label: 'Repo', href: 'https://github.com/omkarswami20/vaultify' }],
  },
]

export const roles = [
  {
    title: 'Associate Software Intern',
    period: 'Jun 2025 — Sep 2025',
    note: 'Four months at TechStalwarts, Mumbai.',
  },
  {
    title: 'Associate Software Engineer',
    period: 'Oct 2025 — Present',
    note: 'Full-time role after the internship.',
  },
]

export const experience = [
  {
    company: 'TechStalwarts',
    product: 'inXits — Wealth Management Platform',
    role: 'Associate Software Intern, then Associate Software Engineer',
    period: 'Jun 2025 — Aug 2026',
    place: 'Mumbai, India',
    points: [
      'Shipped React web features with Redux Toolkit and RTK Query.',
      'Built the matching React Native screens on the same APIs.',
      'Closed 10+ UAT and production defects.',
    ],
  },
  {
    company: 'TechStalwarts',
    product: 'Internal Staffing Platform — Backend Migration',
    role: 'Associate Software Engineer',
    period: 'Oct 2025 — Present',
    place: 'Mumbai, India',
    points: [
      'Helped move the backend from Next.js to Fastify 5 and TypeScript.',
      'Ported Google OAuth and 9-role RBAC, checked against the old access rules.',
      'Wrote 468 Vitest tests and an append-only audit log.',
    ],
  },
]

export const skillGroups = [
  {
    title: 'Languages',
    items: ['JavaScript', 'TypeScript', 'Java', 'SQL'],
  },
  {
    title: 'Frontend',
    items: ['React', 'React Native', 'Redux Toolkit', 'RTK Query'],
  },
  {
    title: 'Backend',
    items: ['Node.js', 'Fastify', 'Express', 'Spring Boot', 'Spring Security', 'Zod'],
  },
  {
    title: 'Data',
    items: ['PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'libSQL / Turso'],
  },
  {
    title: 'Auth & security',
    items: ['JWT', 'RBAC', 'Server-side sessions', 'bcrypt', 'Argon2id'],
  },
  {
    title: 'Tools',
    items: ['Git', 'GitHub Actions', 'Postman', 'Vitest'],
  },
]

export const education = {
  school: 'G.H. Raisoni College of Engineering and Management',
  place: 'Pune, India',
  degree: 'B.Tech, Computer Science and Engineering',
  meta: 'CGPA 7.31 · Full Stack Training 2024–2025 · 2020–2024',
}

export const terminalFrames = [
  {
    label: 'vistora / refresh',
    lines: [
      { kind: 'in', text: 'POST /auth/refresh' },
      { kind: 'ok', text: '200  access + refresh rotated' },
      { kind: 'dim', text: 'old refresh token is now dead' },
    ],
  },
  {
    label: 'vistora / reuse',
    lines: [
      { kind: 'in', text: 'POST /auth/refresh  (replayed token)' },
      { kind: 'warn', text: 'reuse detected' },
      { kind: 'warn', text: 'all sessions revoked' },
    ],
  },
  {
    label: 'slotsync / booking',
    lines: [
      { kind: 'in', text: 'POST /bookings  { startAt }  ×2' },
      { kind: 'ok', text: '201  slot held' },
      { kind: 'warn', text: '409  SLOT_TAKEN' },
    ],
  },
  {
    label: 'staffing / migrate',
    lines: [
      { kind: 'in', text: 'proxy  →  Fastify module 03' },
      { kind: 'ok', text: 'parity fixture  pass' },
      { kind: 'dim', text: 'legacy route still available to roll back' },
    ],
  },
] as const
