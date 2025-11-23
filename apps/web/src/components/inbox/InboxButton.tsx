'use client';

import { Inbox } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useInboxCount } from '@/lib/hooks/use-inbox';
import { useRouter } from 'next/navigation';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

export function InboxButton() {
  const router = useRouter();
  const { unreadCount } = useInboxCount();

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="relative"
            onClick={() => router.push('/dashboard/inbox')}
          >
            <Inbox className="h-5 w-5" />
            {unreadCount > 0 && (
              <Badge
                variant="destructive"
                className="absolute -top-1 -right-1 h-5 min-w-[20px] flex items-center justify-center p-0 text-xs"
              >
                {unreadCount > 99 ? '99+' : unreadCount}
              </Badge>
            )}
            <span className="sr-only">Inbox</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>
            Inbox {unreadCount > 0 && `(${unreadCount} unread)`}
          </p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
