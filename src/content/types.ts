/**
 * The single source of truth for the shape of every piece of content on the
 * site. Sections read from this model; the Studio editor writes to it.
 * Add a field here first, then describe it in `collections.ts`, and the editor
 * form picks it up automatically.
 */

export type Identifiable = { id: string };

export type NavItem = Identifiable & {
  label: string;
  href: string;
};

export type SocialLink = Identifiable & {
  label: string;
  href: string;
  handle: string;
};

export type Fact = Identifiable & {
  label: string;
  value: string;
};

export type Project = Identifiable & {
  title: string;
  category: string;
  year: string;
  summary: string;
  role: string;
  stack: string[];
  liveUrl: string;
  repoUrl: string;
  featured: boolean;
};

export type EducationItem = Identifiable & {
  institution: string;
  program: string;
  period: string;
  location: string;
  detail: string;
  status: 'completed' | 'in-progress' | 'paused';
};

export type ExperienceItem = Identifiable & {
  organisation: string;
  title: string;
  period: string;
  location: string;
  detail: string;
  highlights: string[];
};

export type SkillGroup = Identifiable & {
  label: string;
  items: string[];
};

export type Identity = {
  name: string;
  role: string;
  location: string;
  email: string;
  phone: string;
  availability: string;
  pronouns: string;
  resumeUrl: string;
};

export type HeroContent = {
  eyebrow: string;
  headline: string;
  intro: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
};

export type AboutContent = {
  heading: string;
  lede: string;
  body: string;
};

export type ContactContent = {
  heading: string;
  blurb: string;
  closingNote: string;
};

/** Free-text blocks, edited in place. Keyed by section. */
export type SiteSingletons = {
  identity: Identity;
  hero: HeroContent;
  about: AboutContent;
  contact: ContactContent;
};

/** Ordered lists, edited with add / edit / remove / reorder controls. */
export type SiteCollections = {
  nav: NavItem[];
  facts: Fact[];
  skills: SkillGroup[];
  projects: Project[];
  education: EducationItem[];
  experience: ExperienceItem[];
  socials: SocialLink[];
};

export type SiteContent = SiteSingletons & SiteCollections;

export type CollectionKey = keyof SiteCollections;
export type SingletonKey = keyof SiteSingletons;

export type CollectionItem<K extends CollectionKey> = SiteCollections[K][number];

/** Version marker so stored drafts can be migrated instead of silently breaking. */
export const CONTENT_VERSION = 1;

export type StoredContent = {
  version: number;
  updatedAt: string;
  content: SiteContent;
};
