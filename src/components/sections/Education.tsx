'use client';

import { AddItemButton } from '@/components/editor/AddItemButton';
import { EditableItem } from '@/components/editor/EditableItem';
import { Section } from '@/components/layout/Section';
import { StatusBadge } from '@/components/timeline/StatusBadge';
import { TimelineEntry } from '@/components/timeline/TimelineEntry';
import { EmptyState } from '@/components/ui/EmptyState';
import { Reveal } from '@/components/ui/Reveal';
import { useContent } from '@/state/ContentProvider';

export function Education() {
  const { content } = useContent();
  const education = content.education;

  return (
    <Section
      id="education"
      eyebrow="Education"
      title="Studies and training"
      lede="Degrees, certificates and courses, most recent first."
      actions={<AddItemButton collection="education" />}
    >
      {education.length === 0 ? (
        <EmptyState
          title="No education entries yet"
          description="Add your degree, plus any certificate that is relevant to the work you want next."
          action={<AddItemButton collection="education" hideWhenReadOnly={false} variant="filled" />}
        />
      ) : (
        <ol className="flex flex-col">
          {education.map((item, index) => (
            <Reveal key={item.id} as="li" delay={index * 45}>
              <EditableItem collection="education" id={item.id} index={index} total={education.length}>
                <TimelineEntry
                  period={item.period}
                  title={item.program}
                  subtitle={item.institution}
                  location={item.location}
                  detail={item.detail}
                  badge={<StatusBadge status={item.status} />}
                  last={index === education.length - 1}
                />
              </EditableItem>
            </Reveal>
          ))}
        </ol>
      )}
    </Section>
  );
}
