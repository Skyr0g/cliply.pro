import { useState } from "react";
import { Campaign, CampaignPost, useCampaigns } from "@/hooks/useCampaigns";
import { useGetlateAccounts } from "@/hooks/useGetlateAccounts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Plus, Trash2, GripVertical, Copy } from "lucide-react";
import { format, addDays } from "date-fns";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

interface PostDraft {
  id: string;
  content: string;
  mediaUrl: string;
  scheduledDate: string;
  scheduledTime: string;
  contentType: "post" | "story" | "reel";
}

const DEFAULT_TIMES = ["09:00", "12:00", "15:00", "18:00", "21:00"];

interface SortablePostCardProps {
  post: PostDraft;
  index: number;
  onUpdate: (index: number, updates: Partial<PostDraft>) => void;
  onDuplicate: (index: number) => void;
  onRemove: (index: number) => void;
  canRemove: boolean;
}

function SortablePostCard({
  post,
  index,
  onUpdate,
  onDuplicate,
  onRemove,
  canRemove,
}: SortablePostCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: post.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <Card ref={setNodeRef} style={style} className="relative">
      <div
        {...attributes}
        {...listeners}
        className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground cursor-grab active:cursor-grabbing hover:text-foreground transition-colors"
      >
        <GripVertical className="h-4 w-4" />
      </div>
      <CardContent className="pl-8 pt-4 pb-4">
        <div className="flex items-start gap-4">
          <div className="flex-1 space-y-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
              <span className="font-medium">Post #{index + 1}</span>
            </div>

            <Textarea
              value={post.content}
              onChange={(e) => onUpdate(index, { content: e.target.value })}
              placeholder="Treść posta..."
              rows={3}
              className="resize-none"
            />

            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              <div className="space-y-1">
                <Label className="text-xs">Data</Label>
                <Input
                  type="date"
                  value={post.scheduledDate}
                  onChange={(e) => onUpdate(index, { scheduledDate: e.target.value })}
                  min={format(new Date(), "yyyy-MM-dd")}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Godzina</Label>
                <Select
                  value={post.scheduledTime}
                  onValueChange={(value) => onUpdate(index, { scheduledTime: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DEFAULT_TIMES.map((time) => (
                      <SelectItem key={time} value={time}>
                        {time}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Typ</Label>
                <Select
                  value={post.contentType}
                  onValueChange={(value: "post" | "story" | "reel") =>
                    onUpdate(index, { contentType: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="post">Post</SelectItem>
                    <SelectItem value="story">Story</SelectItem>
                    <SelectItem value="reel">Reel</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Media URL</Label>
                <Input
                  value={post.mediaUrl}
                  onChange={(e) => onUpdate(index, { mediaUrl: e.target.value })}
                  placeholder="https://..."
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onDuplicate(index)}
              title="Duplikuj"
            >
              <Copy className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onRemove(index)}
              disabled={!canRemove}
              title="Usuń"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function CreateCampaignPostsDialog({
  campaign,
  open,
  onOpenChange,
}: {
  campaign: Campaign;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { accounts } = useGetlateAccounts();
  const { addPostsToCampaign } = useCampaigns();
  const [selectedAccounts, setSelectedAccounts] = useState<string[]>([]);
  const [posts, setPosts] = useState<PostDraft[]>([
    {
      id: crypto.randomUUID(),
      content: "",
      mediaUrl: "",
      scheduledDate: format(addDays(new Date(), 1), "yyyy-MM-dd"),
      scheduledTime: "12:00",
      contentType: "post",
    },
  ]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setPosts((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const addPost = () => {
    const lastPost = posts[posts.length - 1];
    const nextDate = lastPost
      ? format(addDays(new Date(lastPost.scheduledDate), 1), "yyyy-MM-dd")
      : format(addDays(new Date(), 1), "yyyy-MM-dd");

    setPosts([
      ...posts,
      {
        id: crypto.randomUUID(),
        content: "",
        mediaUrl: "",
        scheduledDate: nextDate,
        scheduledTime: "12:00",
        contentType: "post",
      },
    ]);
  };

  const duplicatePost = (index: number) => {
    const post = posts[index];
    const newPost = {
      ...post,
      id: crypto.randomUUID(),
      scheduledDate: format(addDays(new Date(post.scheduledDate), 1), "yyyy-MM-dd"),
    };
    const newPosts = [...posts];
    newPosts.splice(index + 1, 0, newPost);
    setPosts(newPosts);
  };

  const removePost = (index: number) => {
    if (posts.length > 1) {
      setPosts(posts.filter((_, i) => i !== index));
    }
  };

  const updatePost = (index: number, updates: Partial<PostDraft>) => {
    setPosts(posts.map((post, i) => (i === index ? { ...post, ...updates } : post)));
  };

  const toggleAccount = (accountId: string) => {
    setSelectedAccounts((prev) =>
      prev.includes(accountId)
        ? prev.filter((id) => id !== accountId)
        : [...prev, accountId]
    );
  };

  const handleSubmit = async () => {
    if (selectedAccounts.length === 0) return;
    if (posts.some((p) => !p.content.trim())) return;

    const campaignPosts: CampaignPost[] = posts.map((post) => {
      const dateTime = new Date(`${post.scheduledDate}T${post.scheduledTime}:00`);
      const selectedAccountsData = accounts.filter((a) => selectedAccounts.includes(a.id));

      return {
        content: post.content,
        mediaUrl: post.mediaUrl || undefined,
        platforms: selectedAccountsData.map((a) => a.platform),
        accountIds: selectedAccounts,
        scheduledFor: dateTime.toISOString(),
        contentType: post.contentType,
      };
    });

    await addPostsToCampaign.mutateAsync({
      campaignId: campaign.id,
      posts: campaignPosts,
    });

    onOpenChange(false);
  };

  const isValid = selectedAccounts.length > 0 && posts.every((p) => p.content.trim());

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Dodaj posty do kampanii</DialogTitle>
          <DialogDescription>
            Kampania: <span className="font-medium">{campaign.name}</span>
            <span className="ml-2 text-xs">(przeciągnij, aby zmienić kolejność)</span>
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-hidden flex flex-col gap-4 py-4">
          {/* Account Selection */}
          <div className="space-y-2">
            <Label>Wybierz konta do publikacji</Label>
            <div className="flex flex-wrap gap-2">
              {accounts.map((account) => (
                <button
                  key={account.id}
                  type="button"
                  onClick={() => toggleAccount(account.id)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors ${
                    selectedAccounts.includes(account.id)
                      ? "border-primary bg-primary/10"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  {account.profilePictureUrl && (
                    <img
                      src={account.profilePictureUrl}
                      alt=""
                      className="w-6 h-6 rounded-full"
                    />
                  )}
                  <span className="text-sm font-medium">
                    {account.username || account.platform}
                  </span>
                  <Badge variant="outline" className="text-xs capitalize">
                    {account.platform}
                  </Badge>
                </button>
              ))}
              {accounts.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  Brak połączonych kont. Dodaj konta w zakładce "Konta".
                </p>
              )}
            </div>
          </div>

          {/* Posts with Drag & Drop */}
          <div className="space-y-2 flex-1 overflow-hidden flex flex-col">
            <div className="flex items-center justify-between">
              <Label>Posty ({posts.length})</Label>
              <Button type="button" variant="outline" size="sm" onClick={addPost}>
                <Plus className="h-4 w-4 mr-1" />
                Dodaj post
              </Button>
            </div>

            <ScrollArea className="flex-1 pr-4">
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={posts.map((p) => p.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-4">
                    {posts.map((post, index) => (
                      <SortablePostCard
                        key={post.id}
                        post={post}
                        index={index}
                        onUpdate={updatePost}
                        onDuplicate={duplicatePost}
                        onRemove={removePost}
                        canRemove={posts.length > 1}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            </ScrollArea>
          </div>
        </div>

        <DialogFooter>
          <div className="flex items-center justify-between w-full">
            <p className="text-sm text-muted-foreground">
              {posts.length} postów na {selectedAccounts.length} kontach
            </p>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Anuluj
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={!isValid || addPostsToCampaign.isPending}
              >
                {addPostsToCampaign.isPending
                  ? "Dodawanie..."
                  : `Zaplanuj ${posts.length} postów`}
              </Button>
            </div>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
