import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export interface Campaign {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  status: "draft" | "scheduled" | "active" | "completed" | "paused";
  start_date: string | null;
  end_date: string | null;
  color: string;
  tags: string[];
  created_at: string;
  updated_at: string;
  posts_count?: number;
}

export interface CreateCampaignData {
  name: string;
  description?: string;
  status?: Campaign["status"];
  start_date?: string;
  end_date?: string;
  color?: string;
  tags?: string[];
}

export interface CampaignPost {
  content: string;
  mediaUrl?: string;
  platforms: string[];
  accountIds: string[];
  scheduledFor: string;
  contentType?: "post" | "story" | "reel";
}

export function useCampaigns() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isCreating, setIsCreating] = useState(false);

  const { data: campaigns = [], isLoading, refetch } = useQuery({
    queryKey: ["campaigns", user?.id],
    queryFn: async () => {
      if (!user) return [];

      const { data, error } = await supabase
        .from("campaigns")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      // Get post counts for each campaign
      const campaignsWithCounts = await Promise.all(
        (data || []).map(async (campaign) => {
          const { count } = await supabase
            .from("scheduled_posts")
            .select("*", { count: "exact", head: true })
            .eq("campaign_id", campaign.id);

          return {
            ...campaign,
            posts_count: count || 0,
          } as Campaign;
        })
      );

      return campaignsWithCounts;
    },
    enabled: !!user,
  });

  const createCampaign = useMutation({
    mutationFn: async (data: CreateCampaignData) => {
      if (!user) throw new Error("Not authenticated");

      const { data: campaign, error } = await supabase
        .from("campaigns")
        .insert({
          user_id: user.id,
          name: data.name,
          description: data.description || null,
          status: data.status || "draft",
          start_date: data.start_date || null,
          end_date: data.end_date || null,
          color: data.color || "#6366f1",
          tags: data.tags || [],
        })
        .select()
        .single();

      if (error) throw error;
      return campaign;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["campaigns"] });
      toast.success("Kampania utworzona!");
    },
    onError: (error) => {
      toast.error(`Błąd: ${error.message}`);
    },
  });

  const updateCampaign = useMutation({
    mutationFn: async ({ id, ...data }: Partial<Campaign> & { id: string }) => {
      const { data: campaign, error } = await supabase
        .from("campaigns")
        .update(data)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return campaign;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["campaigns"] });
      toast.success("Kampania zaktualizowana!");
    },
    onError: (error) => {
      toast.error(`Błąd: ${error.message}`);
    },
  });

  const deleteCampaign = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("campaigns").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["campaigns"] });
      toast.success("Kampania usunięta!");
    },
    onError: (error) => {
      toast.error(`Błąd: ${error.message}`);
    },
  });

  const addPostsToCampaign = useMutation({
    mutationFn: async ({
      campaignId,
      posts,
    }: {
      campaignId: string;
      posts: CampaignPost[];
    }) => {
      if (!user) throw new Error("Not authenticated");

      const { data: session } = await supabase.auth.getSession();
      if (!session?.session?.access_token) throw new Error("No session");

      // Use bulk upload edge function
      const response = await supabase.functions.invoke("getlate-bulk-upload", {
        body: {
          posts: posts.map((post) => ({
            content: post.content,
            mediaUrl: post.mediaUrl,
            platforms: post.platforms,
            accountIds: post.accountIds,
            scheduledFor: post.scheduledFor,
            contentType: post.contentType || "post",
          })),
        },
      });

      if (response.error) throw response.error;

      // Update campaign status if it was draft
      const campaign = campaigns.find((c) => c.id === campaignId);
      if (campaign?.status === "draft") {
        await supabase
          .from("campaigns")
          .update({ status: "scheduled" })
          .eq("id", campaignId);
      }

      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["campaigns"] });
      queryClient.invalidateQueries({ queryKey: ["scheduled-posts"] });
      toast.success("Posty dodane do kampanii!");
    },
    onError: (error) => {
      toast.error(`Błąd: ${error.message}`);
    },
  });

  const getCampaignPosts = async (campaignId: string) => {
    // Use social_accounts_safe view to avoid exposing tokens
    const { data, error } = await supabase
      .from("scheduled_posts")
      .select("*, social_account:social_accounts_safe(id, platform, platform_username, profile_picture_url)")
      .eq("campaign_id", campaignId)
      .order("scheduled_at", { ascending: true });

    if (error) throw error;
    return data;
  };

  return {
    campaigns,
    isLoading,
    isCreating,
    setIsCreating,
    createCampaign,
    updateCampaign,
    deleteCampaign,
    addPostsToCampaign,
    getCampaignPosts,
    refetch,
  };
}
