'use client';

import { InboxIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

interface InboxEmptyProps {
  message?: string;
}

export function InboxEmpty({ message = 'All caught up!' }: InboxEmptyProps) {
  const router = useRouter();

  return (
    <Card>
      <CardContent className="flex flex-col items-center justify-center py-16">
        <div className="rounded-full bg-muted p-4 mb-4">
          <InboxIcon className="h-12 w-12 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold mb-2">{message}</h3>
        <p className="text-sm text-muted-foreground mb-4 text-center max-w-md">
          {message === 'All caught up!'
            ? 'No pending items in your inbox. Great job staying on top of things!'
            : 'There are no items matching your current filters.'}
        </p>
        <Button
          variant="outline"
          onClick={() => router.push('/dashboard/inbox')}
        >
          View All Inbox
        </Button>
      </CardContent>
    </Card>
  );
}
