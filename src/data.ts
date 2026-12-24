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
}

export const navItems = [
  { id: 'workshop', label: 'Workshop' },
  { id: 'work', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
] as const

export type ProjectLink = { label: string; href: string }

export type Project = {
  id: string
  name: string
  tag: string
  status: string
  blurb: string
  points: string[]
  stack: string[]
  links: ProjectLink[]
  color: string
  metric: string
  metricLabel: string
}

export const projects: Project[] = [
  {
    id: 'vistora',
    name: 'Vistora',
    tag: 'Rental platform',
    status: 'Shipped',
    blurb:
      'A Fastify 5 API and a React client. Login is OTP, then MPIN. A refresh token works once, and reuse kills every session.',
    points: [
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
    color: '#8fbfb0',
    metric: '37',
    metricLabel: 'API tests, no database',
  },
  {
    id: 'slotsync',
    name: 'SlotSync',
    tag: 'Booking platform',
    status: 'In progress',
    blurb:
      'Customers book a free hour. Consultants publish weekly hours in their own time zone. The database refuses a double booking.',
    points: [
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
    color: '#e4b15a',
    metric: '409',
    metricLabel: 'when the slot is already taken',
  },
  {
    id: 'crackit',
    name: 'Crackit',
    tag: 'Interview practice',
    status: 'In progress',
    blurb:
      'Write the function, run the tests, then check the concept. The React UI stays thin. Grading lives in the Fastify API.',
    points: [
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
    color: '#9bb4e0',
    metric: '513',
    metricLabel: 'questions across 12 tracks',
  },
  {
    id: 'nexashop',
    name: 'NexaShop',
    tag: 'Spring Boot commerce',
    status: 'Built',
    blurb:
      'A multi-role shop. Customers buy, sellers list products, and admins verify sellers. The API is Spring Boot. The storefront is React.',
    points: [
      'Spring Boot 3.4 and Java 21, with Spring Security and JWT access plus refresh tokens.',
      'MySQL and JPA for catalog, cart, checkout, orders, addresses, and seller verification.',
      'Redis, mail, and OTP flows, plus OpenAPI docs for the API.',
      'React 19 storefront with MUI, Redux Toolkit, and separate customer, seller, and admin screens.',
    ],
    stack: ['Java 21', 'Spring Boot', 'Spring Security', 'MySQL', 'Redis', 'React'],
    links: [{ label: 'Repository', href: 'https://github.com/omkarswami20/nexxa' }],
    color: '#e3a0b0',
    metric: '3',
    metricLabel: 'roles: customer, seller, admin',
  },
]

export const extras = [
  {
    name: 'MealSync',
    note: 'React + Fastify, with live order updates.',
    href: 'https://mealsync-red.vercel.app',
  },
  {
    name: 'Notiflow',
    note: 'Fastify, PostgreSQL, and Redis.',
    href: 'https://github.com/omkarswami20/notiflow',
  },
  {
    name: 'Vaultify',
    note: 'Document upload and verification.',
    href: 'https://github.com/omkarswami20/vaultify',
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
    title: 'inXits · Wealth management platform',
    period: 'Jun 2025 — Aug 2026',
    points: [
      'Shipped React web features with Redux Toolkit and RTK Query.',
      'Built the matching React Native screens on the same APIs.',
      'Closed 10+ UAT and production defects.',
    ],
  },
  {
    company: 'TechStalwarts',
    title: 'Staffing platform · Fastify migration',
    period: 'Oct 2025 — Present',
    points: [
      'Helped move the backend from Next.js to Fastify 5 and TypeScript.',
      'Ported Google OAuth and 9-role RBAC, checked against the old access rules.',
      'Wrote 468 Vitest tests and an append-only audit log.',
    ],
  },
]

export const skills = [
  'JavaScript',
  'TypeScript',
  'Java',
  'React',
  'React Native',
  'Node.js',
  'Fastify',
  'Express',
  'Spring Boot',
  'Spring Security',
  'PostgreSQL',
  'MySQL',
  'MongoDB',
  'Redis',
  'JWT',
  'RBAC',
  'Zod',
  'Vitest',
]

export const education =
  'B.Tech, Computer Science · G.H. Raisoni College, Pune · 2020–2024 · CGPA 7.31'
