'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useInbox } from '@/lib/hooks/use-inbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { CheckCircle, XCircle } from 'lucide-react';

interface InboxActionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  entryId: string;
  action: 'APPROVED' | 'REJECTED';
}

export function InboxActionDialog({
  open,
  onOpenChange,
  entryId,
  action,
}: InboxActionDialogProps) {
  const router = useRouter();
  const { takeAction } = useInbox();
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await takeAction(entryId, action, note);
      onOpenChange(false);
      setNote('');
      router.push('/dashboard/inbox');
    } catch (error) {
      console.error('Failed to take action', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isApprove = action === 'APPROVED';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {isApprove ? (
              <CheckCircle className="h-5 w-5 text-green-500" />
            ) : (
              <XCircle className="h-5 w-5 text-red-500" />
            )}
            {isApprove ? 'Approve Document' : 'Reject Document'}
          </DialogTitle>
          <DialogDescription>
            {isApprove
              ? 'Add an optional note to confirm the approval.'
              : 'Please provide a reason for rejection (required).'}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="note">
              Feedback Note {!isApprove && <span className="text-red-500">*</span>}
            </Label>
            <Textarea
              id="note"
              placeholder={
                isApprove
                  ? 'Dokumen sudah kami terima dan akan diproses...'
                  : 'Mohon upload ulang dokumen dengan format yang benar...'
              }
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={4}
              required={!isApprove}
            />
            <p className="text-xs text-muted-foreground">
              This note will be sent to the client.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            variant={isApprove ? 'default' : 'destructive'}
            onClick={handleSubmit}
            disabled={isSubmitting || (!isApprove && !note.trim())}
          >
            {isSubmitting ? 'Processing...' : isApprove ? 'Approve' : 'Reject'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
