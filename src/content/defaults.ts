import type { SiteContent } from './types';

/**
 * Seed content. This file is the published version of the site: whatever is
 * committed here is what visitors see.
 *
 * Workflow: edit in the browser with the Studio toolbar, press "Export JSON",
 * then paste the result over `defaultContent` below and commit. Nothing else
 * needs to change, because every section reads from this object.
 *
 * Values wrapped in [ brackets ] are placeholders. Replace them before going
 * live; the text inside each one describes what makes a good answer.
 */
export const defaultContent: SiteContent = {
  identity: {
    name: 'Javier Catalán',
    role: 'Backend and Fullstack Software Developer',
    location: 'Chile',
    email: 'hello@javiercatalan.dev',
    phone: '',
    availability: 'Open to new projects',
    pronouns: 'he/him',
    resumeUrl: '/api/cv',
  },

  hero: {
    eyebrow: 'Chile — UTC−4',
    headline: 'I build the parts of a product that have to keep working: APIs, data models, and the services behind them.',
    intro:
      'Backend-focused developer who is comfortable across the whole stack. I care about clear data models, boring reliable services, and code the next person can read without a handover call.',
    primaryCtaLabel: 'See selected work',
    primaryCtaHref: '#projects',
    secondaryCtaLabel: 'Get in touch',
    secondaryCtaHref: '#contact',
  },

  about: {
    heading: 'About',
    lede: 'Most of my work sits behind the interface — schemas, endpoints, jobs, and the decisions that decide how much trouble a system causes a year later.',
    body: '[ Replace this paragraph. Two or three sentences on how you work and what you are drawn to: the problems you like, the constraints you enjoy, the kind of team you do your best work in. Naming a specific tool, domain, or decision you are proud of says more than any list of adjectives. ]',
  },

  contact: {
    heading: 'Contact',
    blurb:
      'Available for freelance and contract work, and always happy to talk through a problem even if it does not turn into a project.',
    closingNote: 'Replies usually within a day, weekdays.',
  },

  nav: [
    { id: 'nav-about', label: 'About', href: '#about' },
    { id: 'nav-projects', label: 'Projects', href: '#projects' },
    { id: 'nav-experience', label: 'Experience', href: '#experience' },
    { id: 'nav-education', label: 'Education', href: '#education' },
    { id: 'nav-contact', label: 'Contact', href: '#contact' },
  ],

  facts: [
    { id: 'fact-base', label: 'Based in', value: '[ Your city ], Chile' },
    { id: 'fact-langs', label: 'Languages', value: 'Spanish (native), English (professional)' },
    { id: 'fact-focus', label: 'Focus', value: 'APIs, data modelling, backend services' },
    { id: 'fact-work', label: 'Working style', value: 'Remote, async-friendly' },
  ],

  skills: [
    {
      id: 'skill-backend',
      label: 'Backend',
      items: ['TypeScript', 'Node.js', 'Python', 'PostgreSQL', 'REST APIs', 'Authentication & authorization'],
    },
    {
      id: 'skill-frontend',
      label: 'Frontend',
      items: ['React', 'Next.js', 'Tailwind CSS', 'Accessibility (WCAG 2.2)'],
    },
    {
      id: 'skill-platform',
      label: 'Platform & practice',
      items: ['Docker', 'CI/CD', 'Git workflows', 'Automated testing', 'Code review', 'Technical writing'],
    },
  ],

  projects: [
    {
      id: 'project-api',
      title: '[ Project name ]',
      category: 'API & services',
      year: '2026',
      summary:
        'One or two sentences: what problem it solved, for whom, and what changed because it exists. For backend work the numbers are the story — requests handled, p95 latency, hours of manual work removed.',
      role: 'Backend development',
      stack: ['Node.js', 'TypeScript', 'PostgreSQL', 'Docker'],
      liveUrl: '',
      repoUrl: 'https://github.com/',
      featured: true,
    },
    {
      id: 'project-fullstack',
      title: '[ Second project ]',
      category: 'Fullstack application',
      year: '2025',
      summary:
        'Keep every summary the same shape so the grid scans quickly: problem, approach, result. Cut anything a reader would skip. Say what you owned if it was a team effort.',
      role: 'Design and development',
      stack: ['Next.js', 'TypeScript', 'Prisma'],
      liveUrl: 'https://example.com',
      repoUrl: 'https://github.com/',
      featured: true,
    },
    {
      id: 'project-tooling',
      title: '[ Third project ]',
      category: 'Tooling & open source',
      year: '2025',
      summary:
        'Smaller pieces still earn a place if they show range: a library, a CLI, a migration script that saved a team real time, or a contribution you are proud of.',
      role: 'Author',
      stack: ['Python', 'CLI'],
      liveUrl: '',
      repoUrl: 'https://github.com/',
      featured: false,
    },
  ],

  education: [
    {
      id: 'edu-icci',
      program: 'Civil Engineering in Computer Science and Informatics (ICCI)',
      institution: 'Universidad Católica del Norte',
      period: '[ 2020 — 2026 ]',
      location: '[ Antofagasta ], Chile',
      detail:
        'Optional. Name a concentration, a thesis topic, or a result worth knowing — a capstone system you built, a distinction, a research group. Leave it empty if there is nothing to add.',
      status: 'in-progress',
    },
    {
      id: 'edu-cert',
      program: '[ Certificate or course ]',
      institution: '[ Institution ]',
      period: '2025',
      location: 'Online',
      detail:
        'Short courses and certificates belong here too, as long as they are relevant to the work you want next. Remove this entry if you have none.',
      status: 'completed',
    },
  ],

  experience: [
    {
      id: 'exp-current',
      organisation: '[ Company or client ]',
      title: '[ Your title ]',
      period: '2025 — Present',
      location: 'Remote',
      detail: 'One sentence on the scope: the team, the product, and what you owned.',
      highlights: [
        'Start each line with a verb and end it with an outcome.',
        'Prefer three strong lines over six vague ones.',
      ],
    },
    {
      id: 'exp-earlier',
      organisation: '[ Earlier role or client ]',
      title: '[ Your title ]',
      period: '2023 — 2025',
      location: '[ City ], Chile',
      detail:
        'Internships, freelance clients, and university projects with real users all count. Say what you built, not what you were exposed to.',
      highlights: ['Shipped X, which did Y.'],
    },
  ],

  socials: [
    { id: 'social-github', label: 'GitHub', href: 'https://github.com/', handle: '@javiercatalan' },
    { id: 'social-linkedin', label: 'LinkedIn', href: 'https://linkedin.com/in/', handle: 'in/javiercatalan' },
    { id: 'social-email', label: 'Email', href: 'mailto:hello@javiercatalan.dev', handle: 'hello@javiercatalan.dev' },
  ],
};
