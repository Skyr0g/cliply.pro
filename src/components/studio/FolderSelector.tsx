import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { FolderPlus, Folder, Check } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface FolderType {
  id: string;
  name: string;
  description: string | null;
}

interface FolderSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (folderId: string) => void;
}

export const FolderSelector = ({ isOpen, onClose, onSelect }: FolderSelectorProps) => {
  const [folders, setFolders] = useState<FolderType[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadFolders();
    }
  }, [isOpen]);

  const loadFolders = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('folders')
        .select('*')
        .order('name');

      if (error) throw error;
      setFolders(data || []);
    } catch (error) {
      console.error('Error loading folders:', error);
    } finally {
      setLoading(false);
    }
  };

  const createFolder = async () => {
    if (!newFolderName.trim()) {
      toast.error('Nazwa folderu jest wymagana');
      return;
    }

    setCreating(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('folders')
        .insert({
          user_id: user.id,
          name: newFolderName.trim(),
        })
        .select()
        .single();

      if (error) throw error;

      setFolders([...folders, data]);
      setNewFolderName('');
      setIsCreating(false);
      setSelectedId(data.id);
      toast.success('Folder został utworzony');
    } catch (error) {
      console.error('Error creating folder:', error);
      toast.error('Nie udało się utworzyć folderu');
    } finally {
      setCreating(false);
    }
  };

  const handleConfirm = () => {
    if (selectedId) {
      onSelect(selectedId);
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Zapisz do folderu</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 pt-4">
          {loading ? (
            <div className="space-y-2">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-12 bg-muted animate-pulse rounded-lg" />
              ))}
            </div>
          ) : (
            <>
              {/* Folder list */}
              <div className="space-y-2 max-h-[300px] overflow-y-auto">
                {folders.length === 0 && !isCreating && (
                  <p className="text-center text-muted-foreground py-8">
                    Nie masz jeszcze żadnych folderów
                  </p>
                )}

                {folders.map(folder => (
                  <button
                    key={folder.id}
                    onClick={() => setSelectedId(folder.id)}
                    className={cn(
                      'w-full p-3 rounded-lg border-2 flex items-center gap-3 transition-all text-left',
                      selectedId === folder.id
                        ? 'border-primary bg-primary/10'
                        : 'border-border hover:border-primary/50'
                    )}
                  >
                    <Folder className="w-5 h-5 text-muted-foreground" />
                    <span className="flex-1 font-medium">{folder.name}</span>
                    {selectedId === folder.id && (
                      <Check className="w-5 h-5 text-primary" />
                    )}
                  </button>
                ))}

                {/* Create new folder form */}
                {isCreating ? (
                  <div className="p-3 rounded-lg border-2 border-dashed border-primary/50 space-y-3">
                    <Input
                      value={newFolderName}
                      onChange={e => setNewFolderName(e.target.value)}
                      placeholder="Nazwa folderu"
                      autoFocus
                    />
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setIsCreating(false);
                          setNewFolderName('');
                        }}
                        className="flex-1"
                      >
                        Anuluj
                      </Button>
                      <Button
                        size="sm"
                        onClick={createFolder}
                        disabled={creating}
                        className="flex-1"
                      >
                        {creating ? 'Tworzenie...' : 'Utwórz'}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setIsCreating(true)}
                    className="w-full p-3 rounded-lg border-2 border-dashed border-border hover:border-primary/50 flex items-center justify-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <FolderPlus className="w-5 h-5" />
                    <span>Nowy folder</span>
                  </button>
                )}
              </div>

              {/* Confirm button */}
              <Button
                onClick={handleConfirm}
                disabled={!selectedId}
                className="w-full bg-gradient-to-r from-primary to-accent hover:opacity-90"
              >
                Zapisz do folderu
              </Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
