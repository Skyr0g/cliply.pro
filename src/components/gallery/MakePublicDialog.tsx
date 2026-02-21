import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Globe, Shield, Eye } from 'lucide-react';

interface MakePublicDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (authorName: string) => void;
}

export const MakePublicDialog = ({ open, onOpenChange, onConfirm }: MakePublicDialogProps) => {
  const [authorName, setAuthorName] = useState('');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5 text-primary" />
            Share to Public Gallery
          </DialogTitle>
          <DialogDescription>
            Make your project visible in the cliply.pro gallery as inspiration for others.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="rounded-lg border border-border/50 bg-muted/30 p-4 space-y-3">
            <div className="flex items-start gap-3">
              <Eye className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <p className="text-sm text-muted-foreground">
                Public projects will be visible in the cliply.pro gallery as inspiration. Other users <strong>cannot</strong> edit, copy, or reuse them.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <Shield className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <p className="text-sm text-muted-foreground">
                Your content will be protected with watermarks and download prevention. You retain full ownership.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="author-name">Display name (attribution)</Label>
            <Input
              id="author-name"
              placeholder="@yourname"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
            />
          </div>

          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button
              onClick={() => { onConfirm(authorName || 'Anonymous'); onOpenChange(false); }}
              className="gap-2"
            >
              <Globe className="h-4 w-4" />
              Make Public
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
