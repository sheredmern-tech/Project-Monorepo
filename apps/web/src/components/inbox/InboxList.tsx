'use client';

import { InboxEntry } from '@/types/entities/inbox';
import { InboxItem } from './InboxItem';

interface InboxListProps {
  entries: InboxEntry[];
}

export function InboxList({ entries }: InboxListProps) {
  return (
    <div className="space-y-2">
      {entries.map((entry) => (
        <InboxItem key={entry.id} entry={entry} />
      ))}
    </div>
  );
}
