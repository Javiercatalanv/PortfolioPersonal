/**
 * The page's section order and their labels. Shared by the page composition and
 * the header navigation so "where am I" and "what order is this in" can never
 * disagree.
 */
export type SectionRef = { id: string; label: string };

export const sections: SectionRef[] = [
  { id: 'top', label: 'Intro' },
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'skills', label: 'Toolkit' },
  { id: 'contact', label: 'Contact' },
];
