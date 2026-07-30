import type { CollectionKey, SingletonKey, SiteContent } from './types';

export type FieldType = 'text' | 'textarea' | 'url' | 'email' | 'list' | 'select' | 'switch';

export type FieldDef = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  helper?: string;
  placeholder?: string;
  options?: { value: string; label: string }[];
  /** For `list` fields: the noun shown on the "add" control. */
  itemNoun?: string;
};

export type CollectionDef = {
  key: CollectionKey;
  /** Plural name, used in headings and the Studio panel. */
  label: string;
  /** Singular name, used in buttons: "Add project". */
  singular: string;
  /** Which field identifies an item in confirmation dialogs. */
  titleField: string;
  fields: FieldDef[];
  /** A blank item; the id is assigned by the content store. */
  blank: () => Record<string, unknown>;
};

const STATUS_OPTIONS = [
  { value: 'completed', label: 'Completed' },
  { value: 'in-progress', label: 'In progress' },
  { value: 'paused', label: 'Paused' },
];

/**
 * One registry entry per editable list. Adding a new section to the site means
 * adding an entry here plus a presentational component — the editor UI,
 * validation, reordering and delete flow are all derived from this definition.
 */
export const collections: Record<CollectionKey, CollectionDef> = {
  nav: {
    key: 'nav',
    label: 'Navigation links',
    singular: 'Link',
    titleField: 'label',
    fields: [
      { name: 'label', label: 'Label', type: 'text', required: true, placeholder: 'Projects' },
      {
        name: 'href',
        label: 'Target',
        type: 'text',
        required: true,
        placeholder: '#projects',
        helper: 'An anchor on this page (#projects) or a full URL.',
      },
    ],
    blank: () => ({ label: '', href: '#' }),
  },

  facts: {
    key: 'facts',
    label: 'Quick facts',
    singular: 'Fact',
    titleField: 'label',
    fields: [
      { name: 'label', label: 'Label', type: 'text', required: true, placeholder: 'Based in' },
      { name: 'value', label: 'Value', type: 'text', required: true, placeholder: 'Valdivia, Chile' },
    ],
    blank: () => ({ label: '', value: '' }),
  },

  skills: {
    key: 'skills',
    label: 'Skill groups',
    singular: 'Group',
    titleField: 'label',
    fields: [
      { name: 'label', label: 'Group name', type: 'text', required: true, placeholder: 'Frontend' },
      { name: 'items', label: 'Skills', type: 'list', itemNoun: 'skill', helper: 'Order matters — lead with what you want to be hired for.' },
    ],
    blank: () => ({ label: '', items: [] }),
  },

  projects: {
    key: 'projects',
    label: 'Projects',
    singular: 'Project',
    titleField: 'title',
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'category', label: 'Category', type: 'text', placeholder: 'Web application', helper: 'Used as the filter label in the project grid.' },
      { name: 'year', label: 'Year', type: 'text', placeholder: '2026' },
      { name: 'summary', label: 'Summary', type: 'textarea', required: true, helper: 'Problem, approach, result. Two sentences is usually enough.' },
      { name: 'role', label: 'Your role', type: 'text', placeholder: 'Design and development' },
      { name: 'stack', label: 'Stack', type: 'list', itemNoun: 'technology' },
      { name: 'liveUrl', label: 'Live URL', type: 'url', placeholder: 'https://' },
      { name: 'repoUrl', label: 'Repository URL', type: 'url', placeholder: 'https://github.com/' },
      { name: 'featured', label: 'Feature this project', type: 'switch', helper: 'Featured projects appear first and get a wider card.' },
    ],
    blank: () => ({
      title: '',
      category: '',
      year: String(new Date().getFullYear()),
      summary: '',
      role: '',
      stack: [],
      liveUrl: '',
      repoUrl: '',
      featured: false,
    }),
  },

  education: {
    key: 'education',
    label: 'Education',
    singular: 'Entry',
    titleField: 'program',
    fields: [
      { name: 'program', label: 'Programme', type: 'text', required: true, placeholder: 'BSc Computer Science' },
      { name: 'institution', label: 'Institution', type: 'text', required: true },
      { name: 'period', label: 'Period', type: 'text', placeholder: '2021 — 2026' },
      { name: 'location', label: 'Location', type: 'text', placeholder: 'Valdivia, Chile' },
      { name: 'status', label: 'Status', type: 'select', options: STATUS_OPTIONS },
      { name: 'detail', label: 'Detail', type: 'textarea', helper: 'Optional. A concentration, thesis topic or notable result.' },
    ],
    blank: () => ({ program: '', institution: '', period: '', location: '', status: 'completed', detail: '' }),
  },

  experience: {
    key: 'experience',
    label: 'Experience',
    singular: 'Role',
    titleField: 'title',
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'organisation', label: 'Organisation', type: 'text', required: true },
      { name: 'period', label: 'Period', type: 'text', placeholder: '2025 — Present' },
      { name: 'location', label: 'Location', type: 'text', placeholder: 'Remote' },
      { name: 'detail', label: 'Scope', type: 'textarea', helper: 'One sentence on the team, product and what you owned.' },
      { name: 'highlights', label: 'Highlights', type: 'list', itemNoun: 'highlight' },
    ],
    blank: () => ({ title: '', organisation: '', period: '', location: '', detail: '', highlights: [] }),
  },

  socials: {
    key: 'socials',
    label: 'Social links',
    singular: 'Link',
    titleField: 'label',
    fields: [
      { name: 'label', label: 'Platform', type: 'text', required: true, placeholder: 'GitHub' },
      { name: 'handle', label: 'Display text', type: 'text', required: true, placeholder: '@javiercatalan' },
      { name: 'href', label: 'URL', type: 'url', required: true, placeholder: 'https://github.com/' },
    ],
    blank: () => ({ label: '', handle: '', href: '' }),
  },
};

/** Editable single blocks, exposed as forms in the Studio panel. */
export const singletons: Record<SingletonKey, { label: string; fields: FieldDef[] }> = {
  identity: {
    label: 'Personal information',
    fields: [
      { name: 'name', label: 'Full name', type: 'text', required: true },
      { name: 'role', label: 'Role', type: 'text', required: true, placeholder: 'Software developer' },
      { name: 'location', label: 'Location', type: 'text' },
      { name: 'email', label: 'Email', type: 'email', required: true },
      { name: 'phone', label: 'Phone', type: 'text', helper: 'Optional. Left out of the page when empty.' },
      { name: 'pronouns', label: 'Pronouns', type: 'text', helper: 'Optional.' },
      { name: 'availability', label: 'Availability', type: 'text', placeholder: 'Open to new projects' },
      {
        name: 'resumeUrl',
        label: 'CV link',
        type: 'text',
        placeholder: '/api/cv',
        helper:
          'Leave as /api/cv to use the file uploaded in the CV attachment tab. Or point it at a PDF you placed in /public.',
      },
    ],
  },
  hero: {
    label: 'Hero',
    fields: [
      { name: 'eyebrow', label: 'Eyebrow', type: 'text' },
      { name: 'headline', label: 'Headline', type: 'textarea', required: true },
      { name: 'intro', label: 'Intro', type: 'textarea', required: true },
      { name: 'primaryCtaLabel', label: 'Primary button', type: 'text' },
      { name: 'primaryCtaHref', label: 'Primary button target', type: 'text' },
      { name: 'secondaryCtaLabel', label: 'Secondary button', type: 'text' },
      { name: 'secondaryCtaHref', label: 'Secondary button target', type: 'text' },
    ],
  },
  about: {
    label: 'About',
    fields: [
      { name: 'heading', label: 'Heading', type: 'text', required: true },
      { name: 'lede', label: 'Lede', type: 'textarea' },
      { name: 'body', label: 'Body', type: 'textarea' },
    ],
  },
  contact: {
    label: 'Contact',
    fields: [
      { name: 'heading', label: 'Heading', type: 'text', required: true },
      { name: 'blurb', label: 'Blurb', type: 'textarea' },
      { name: 'closingNote', label: 'Closing note', type: 'text' },
    ],
  },
};

export const collectionOrder: CollectionKey[] = [
  'projects',
  'experience',
  'education',
  'skills',
  'facts',
  'socials',
  'nav',
];

export function isCollectionKey(value: string): value is CollectionKey {
  return value in collections;
}

export type ContentDraft = SiteContent;
