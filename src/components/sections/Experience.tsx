'use client';

import { AddItemButton } from '@/components/editor/AddItemButton';
import { EditableItem } from '@/components/editor/EditableItem';
import { Section } from '@/components/layout/Section';
import { TimelineEntry } from '@/components/timeline/TimelineEntry';
import { EmptyState } from '@/components/ui/EmptyState';
import { Reveal } from '@/components/ui/Reveal';
import { useContent } from '@/state/ContentProvider';

export function Experience() {
  const { content } = useContent();
  const experience = content.experience;

  return (
    <Section
      id="experience"
      eyebrow="Experience"
      title="Where I have worked"
      lede="Roles, clients and the things I owned in each one."
      actions={<AddItemButton collection="experience" />}
    >
      {experience.length === 0 ? (
        <EmptyState
          title="No roles yet"
          description="Internships, freelance clients and volunteer work all count. Say what you built, not what you were exposed to."
          action={<AddItemButton collection="experience" hideWhenReadOnly={false} variant="filled" />}
        />
      ) : (
        <ol className="flex flex-col">
          {experience.map((item, index) => (
            <Reveal key={item.id} as="li" delay={index * 45}>
              <EditableItem collection="experience" id={item.id} index={index} total={experience.length}>
                <TimelineEntry
                  period={item.period}
                  title={item.title}
                  subtitle={item.organisation}
                  location={item.location}
                  detail={item.detail}
                  highlights={item.highlights}
                  last={index === experience.length - 1}
                />
              </EditableItem>
            </Reveal>
          ))}
        </ol>
      )}
    </Section>
  );
}
