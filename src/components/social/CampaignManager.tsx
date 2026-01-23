import { useState } from "react";
import { useCampaigns, Campaign, CreateCampaignData } from "@/hooks/useCampaigns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import {
  Plus,
  Calendar,
  Layers,
  MoreVertical,
  Pencil,
  Trash2,
  Play,
  Pause,
  CheckCircle,
  Clock,
  FileText,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { format } from "date-fns";
import { pl } from "date-fns/locale";
import { CreateCampaignPostsDialog } from "./CreateCampaignPostsDialog";

const STATUS_CONFIG: Record<Campaign["status"], { label: string; color: string; icon: React.ElementType }> = {
  draft: { label: "Szkic", color: "bg-muted text-muted-foreground", icon: FileText },
  scheduled: { label: "Zaplanowana", color: "bg-blue-500/20 text-blue-500", icon: Clock },
  active: { label: "Aktywna", color: "bg-green-500/20 text-green-500", icon: Play },
  completed: { label: "Zakończona", color: "bg-primary/20 text-primary", icon: CheckCircle },
  paused: { label: "Wstrzymana", color: "bg-yellow-500/20 text-yellow-500", icon: Pause },
};

const COLORS = [
  "#6366f1", "#8b5cf6", "#d946ef", "#ec4899", "#f43f5e",
  "#ef4444", "#f97316", "#eab308", "#22c55e", "#14b8a6",
  "#06b6d4", "#3b82f6",
];

export function CampaignManager() {
  const { campaigns, isLoading, createCampaign, updateCampaign, deleteCampaign } = useCampaigns();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null);
  const [addingPostsCampaign, setAddingPostsCampaign] = useState<Campaign | null>(null);

  const [formData, setFormData] = useState<CreateCampaignData>({
    name: "",
    description: "",
    color: "#6366f1",
    tags: [],
  });

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      color: "#6366f1",
      tags: [],
    });
  };

  const handleCreate = async () => {
    if (!formData.name.trim()) return;

    await createCampaign.mutateAsync(formData);
    setIsCreateOpen(false);
    resetForm();
  };

  const handleUpdate = async () => {
    if (!editingCampaign || !formData.name.trim()) return;

    await updateCampaign.mutateAsync({
      id: editingCampaign.id,
      name: formData.name,
      description: formData.description,
      color: formData.color,
      tags: formData.tags,
    });
    setEditingCampaign(null);
    resetForm();
  };

  const handleDelete = async (id: string) => {
    if (confirm("Czy na pewno chcesz usunąć tę kampanię?")) {
      await deleteCampaign.mutateAsync(id);
    }
  };

  const handleStatusChange = async (campaign: Campaign, newStatus: Campaign["status"]) => {
    await updateCampaign.mutateAsync({
      id: campaign.id,
      status: newStatus,
    });
  };

  const openEdit = (campaign: Campaign) => {
    setFormData({
      name: campaign.name,
      description: campaign.description || "",
      color: campaign.color,
      tags: campaign.tags,
    });
    setEditingCampaign(campaign);
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader>
              <div className="h-5 bg-muted rounded w-1/3" />
              <div className="h-4 bg-muted rounded w-1/2 mt-2" />
            </CardHeader>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Kampanie</h3>
          <p className="text-sm text-muted-foreground">
            Planuj i zarządzaj seriami postów
          </p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="h-4 w-4 mr-2" />
              Nowa kampania
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Utwórz nową kampanię</DialogTitle>
              <DialogDescription>
                Kampania pozwala grupować i planować serie powiązanych postów
              </DialogDescription>
            </DialogHeader>
            <CampaignForm formData={formData} setFormData={setFormData} />
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
                Anuluj
              </Button>
              <Button 
                onClick={handleCreate} 
                disabled={!formData.name.trim() || createCampaign.isPending}
              >
                {createCampaign.isPending ? "Tworzenie..." : "Utwórz kampanię"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {campaigns.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Layers className="h-12 w-12 text-muted-foreground mb-4" />
            <h4 className="font-semibold mb-2">Brak kampanii</h4>
            <p className="text-sm text-muted-foreground mb-4">
              Utwórz pierwszą kampanię, aby planować serie postów
            </p>
            <Button onClick={() => setIsCreateOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Utwórz kampanię
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {campaigns.map((campaign) => {
            const StatusIcon = STATUS_CONFIG[campaign.status].icon;
            return (
              <Card key={campaign.id} className="group relative overflow-hidden">
                <div
                  className="absolute top-0 left-0 right-0 h-1"
                  style={{ backgroundColor: campaign.color }}
                />
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1 flex-1 min-w-0">
                      <CardTitle className="text-base truncate pr-8">
                        {campaign.name}
                      </CardTitle>
                      {campaign.description && (
                        <CardDescription className="line-clamp-2">
                          {campaign.description}
                        </CardDescription>
                      )}
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 absolute top-2 right-2"
                        >
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openEdit(campaign)}>
                          <Pencil className="h-4 w-4 mr-2" />
                          Edytuj
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setAddingPostsCampaign(campaign)}>
                          <Plus className="h-4 w-4 mr-2" />
                          Dodaj posty
                        </DropdownMenuItem>
                        {campaign.status === "active" && (
                          <DropdownMenuItem onClick={() => handleStatusChange(campaign, "paused")}>
                            <Pause className="h-4 w-4 mr-2" />
                            Wstrzymaj
                          </DropdownMenuItem>
                        )}
                        {campaign.status === "paused" && (
                          <DropdownMenuItem onClick={() => handleStatusChange(campaign, "active")}>
                            <Play className="h-4 w-4 mr-2" />
                            Wznów
                          </DropdownMenuItem>
                        )}
                        {campaign.status === "scheduled" && (
                          <DropdownMenuItem onClick={() => handleStatusChange(campaign, "active")}>
                            <Play className="h-4 w-4 mr-2" />
                            Aktywuj
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem
                          onClick={() => handleDelete(campaign.id)}
                          className="text-destructive"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Usuń
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="flex items-center gap-2 mb-3">
                    <Badge className={STATUS_CONFIG[campaign.status].color}>
                      <StatusIcon className="h-3 w-3 mr-1" />
                      {STATUS_CONFIG[campaign.status].label}
                    </Badge>
                    <Badge variant="outline">
                      {campaign.posts_count || 0} postów
                    </Badge>
                  </div>

                  {(campaign.start_date || campaign.end_date) && (
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {campaign.start_date && format(new Date(campaign.start_date), "d MMM", { locale: pl })}
                      {campaign.start_date && campaign.end_date && " - "}
                      {campaign.end_date && format(new Date(campaign.end_date), "d MMM yyyy", { locale: pl })}
                    </div>
                  )}

                  {campaign.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {campaign.tags.slice(0, 3).map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                      {campaign.tags.length > 3 && (
                        <Badge variant="secondary" className="text-xs">
                          +{campaign.tags.length - 3}
                        </Badge>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Edit Dialog */}
      <Dialog open={!!editingCampaign} onOpenChange={(open) => !open && setEditingCampaign(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edytuj kampanię</DialogTitle>
          </DialogHeader>
          <CampaignForm formData={formData} setFormData={setFormData} />
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingCampaign(null)}>
              Anuluj
            </Button>
            <Button
              onClick={handleUpdate}
              disabled={!formData.name.trim() || updateCampaign.isPending}
            >
              {updateCampaign.isPending ? "Zapisywanie..." : "Zapisz zmiany"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Posts Dialog */}
      {addingPostsCampaign && (
        <CreateCampaignPostsDialog
          campaign={addingPostsCampaign}
          open={!!addingPostsCampaign}
          onOpenChange={(open) => !open && setAddingPostsCampaign(null)}
        />
      )}
    </div>
  );
}

function CampaignForm({
  formData,
  setFormData,
}: {
  formData: CreateCampaignData;
  setFormData: React.Dispatch<React.SetStateAction<CreateCampaignData>>;
}) {
  const [tagInput, setTagInput] = useState("");

  const addTag = () => {
    if (tagInput.trim() && !formData.tags?.includes(tagInput.trim())) {
      setFormData((prev) => ({
        ...prev,
        tags: [...(prev.tags || []), tagInput.trim()],
      }));
      setTagInput("");
    }
  };

  const removeTag = (tag: string) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags?.filter((t) => t !== tag) || [],
    }));
  };

  return (
    <div className="space-y-4 py-4">
      <div className="space-y-2">
        <Label htmlFor="name">Nazwa kampanii *</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
          placeholder="np. Promocja letnia 2024"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Opis</Label>
        <Textarea
          id="description"
          value={formData.description || ""}
          onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
          placeholder="Opcjonalny opis kampanii..."
          rows={3}
        />
      </div>

      <div className="space-y-2">
        <Label>Kolor</Label>
        <div className="flex flex-wrap gap-2">
          {COLORS.map((color) => (
            <button
              key={color}
              type="button"
              className={`w-8 h-8 rounded-full border-2 transition-all ${
                formData.color === color ? "border-foreground scale-110" : "border-transparent"
              }`}
              style={{ backgroundColor: color }}
              onClick={() => setFormData((prev) => ({ ...prev, color }))}
            />
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Tagi</Label>
        <div className="flex gap-2">
          <Input
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            placeholder="Dodaj tag..."
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTag())}
          />
          <Button type="button" variant="outline" onClick={addTag}>
            Dodaj
          </Button>
        </div>
        {formData.tags && formData.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {formData.tags.map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
                className="cursor-pointer"
                onClick={() => removeTag(tag)}
              >
                {tag} ×
              </Badge>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
