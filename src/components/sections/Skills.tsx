'use client';

import { AddItemButton } from '@/components/editor/AddItemButton';
import { EditableItem } from '@/components/editor/EditableItem';
import { Section } from '@/components/layout/Section';
import { EmptyState } from '@/components/ui/EmptyState';
import { Reveal } from '@/components/ui/Reveal';
import { Tag } from '@/components/ui/Tag';
import { useContent } from '@/state/ContentProvider';

export function Skills() {
  const { content } = useContent();
  const skills = content.skills;

  return (
    <Section
      id="skills"
      eyebrow="Toolkit"
      title="What I work with"
      lede="Grouped by where it sits in the stack, ordered by how much I use it."
      actions={<AddItemButton collection="skills" />}
    >
      {skills.length === 0 ? (
        <EmptyState
          title="No skill groups yet"
          description="Two or three groups is plenty. A long undifferentiated list tells a reader nothing."
          action={<AddItemButton collection="skills" hideWhenReadOnly={false} variant="filled" />}
        />
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {skills.map((group, index) => (
            <Reveal key={group.id} as="li" delay={index * 45} className="h-full">
              <EditableItem
                collection="skills"
                id={group.id}
                index={index}
                total={skills.length} className="h-full"
              >
                <div className="card flex h-full flex-col gap-4 p-6">
                  <h3 className="font-mono text-caption uppercase tracking-[0.14em] text-ink-tertiary">{group.label}</h3>
                  {group.items.length === 0 ? (
                    <p className="text-subhead text-ink-tertiary">Nothing listed yet.</p>
                  ) : (
                    <ul className="flex flex-wrap gap-2">
                      {group.items.map((item) => (
                        <li key={item}>
                          <Tag>{item}</Tag>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </EditableItem>
            </Reveal>
          ))}
        </ul>
      )}
    </Section>
  );
}
