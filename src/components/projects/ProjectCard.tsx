import { ArrowUpRight, GitBranch } from 'lucide-react';

import { Tag } from '@/components/ui/Tag';
import type { Project } from '@/content/types';
import { cn } from '@/lib/cn';

/**
 * Presentational only — editing controls are attached by the wrapping
 * EditableItem, so this stays reusable outside the editor.
 */
export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className={cn('card flex h-full flex-col gap-4 p-6', project.featured && 'sm:gap-5')}>
      <header className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className={cn('font-semibold', project.featured ? 'text-title2' : 'text-title3')}>{project.title}</h3>
          {project.role ? <p className="mt-1 text-footnote text-ink-secondary">{project.role}</p> : null}
        </div>
        <p className="tabular shrink-0 font-mono text-caption text-ink-tertiary">{project.year}</p>
      </header>

      <p className="text-subhead leading-relaxed text-ink-secondary">{project.summary}</p>

      {project.stack.length > 0 ? (
        <ul className="mt-auto flex flex-wrap gap-1.5" aria-label="Technologies used">
          {project.stack.map((item) => (
            <li key={item}>
              <Tag>{item}</Tag>
            </li>
          ))}
        </ul>
      ) : null}

      {project.liveUrl || project.repoUrl ? (
        <footer className="-mx-2 flex flex-wrap items-center gap-1 border-t border-line/50 pt-3">
          {project.liveUrl ? (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="press inline-flex min-h-11 items-center gap-1.5 rounded-capsule px-2 text-subhead font-medium text-accent hover:bg-accent/12"
            >
              Visit project
              <ArrowUpRight aria-hidden className="size-4" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          ) : null}
          {project.repoUrl ? (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="press inline-flex min-h-11 items-center gap-1.5 rounded-capsule px-2 text-subhead text-ink-secondary hover:bg-ink/8 hover:text-ink"
            >
              <GitBranch aria-hidden className="size-4" />
              Source
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          ) : null}
        </footer>
      ) : null}
    </article>
  );
}
