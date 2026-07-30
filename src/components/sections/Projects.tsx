'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

import { AddItemButton } from '@/components/editor/AddItemButton';
import { EditableItem } from '@/components/editor/EditableItem';
import { Section } from '@/components/layout/Section';
import { ProjectCard } from '@/components/projects/ProjectCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { Reveal } from '@/components/ui/Reveal';
import { SegmentedControl, type Segment } from '@/components/ui/SegmentedControl';
import { usePreferences } from '@/hooks/usePreferences';
import { cn } from '@/lib/cn';
import { crossFade, springUI } from '@/lib/motion';
import { useContent } from '@/state/ContentProvider';

const ALL = 'All';

export function Projects() {
  const { content } = useContent();
  const { reducedMotion } = usePreferences();
  const projects = content.projects;
  const [category, setCategory] = useState(ALL);

  const segments = useMemo<Segment[]>(() => {
    const counts = new Map<string, number>();
    for (const project of projects) {
      if (!project.category) continue;
      counts.set(project.category, (counts.get(project.category) ?? 0) + 1);
    }
    return [
      { value: ALL, label: ALL, count: projects.length },
      ...Array.from(counts, ([value, count]) => ({ value, label: value, count })),
    ];
  }, [projects]);

  const visible = useMemo(() => {
    const filtered = category === ALL ? projects : projects.filter((project) => project.category === category);
    return [...filtered].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [projects, category]);

  return (
    <Section
      id="projects"
      eyebrow="Selected work"
      title="Projects"
      lede="Each entry names the problem, the approach, and what changed as a result."
      actions={<AddItemButton collection="projects" />}
    >
      {projects.length === 0 ? (
        <EmptyState
          title="No projects yet"
          description="Start with the piece of work you would want to be judged on. Two or three strong entries beat a long list."
          action={<AddItemButton collection="projects" hideWhenReadOnly={false} variant="filled" />}
        />
      ) : (
        <div className="flex flex-col gap-7">
          <Reveal>
            <SegmentedControl
              label="Filter projects by category"
              segments={segments}
              value={category}
              onChange={setCategory}
            />
          </Reveal>

          {visible.length === 0 ? (
            <EmptyState
              title={`Nothing under "${category}"`}
              description="Try another category, or add a project to this one."
              action={<AddItemButton collection="projects" hideWhenReadOnly={false} />}
            />
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2">
              {/* Filtering reflows with a layout spring, so cards travel to their
                  new position instead of popping there. */}
              <AnimatePresence initial={false} mode="popLayout">
                {visible.map((project) => (
                  <motion.li
                    key={project.id}
                    layout={!reducedMotion}
                    initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
                    animate={reducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
                    exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
                    transition={reducedMotion ? crossFade : springUI}
                    className={cn('h-full', project.featured && 'sm:col-span-2')}
                  >
                    <EditableItem
                      collection="projects"
                      id={project.id}
                      index={projects.findIndex((entry) => entry.id === project.id)}
                      total={projects.length}
                      className="h-full"
                    >
                      <ProjectCard project={project} />
                    </EditableItem>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}
        </div>
      )}
    </Section>
  );
}
