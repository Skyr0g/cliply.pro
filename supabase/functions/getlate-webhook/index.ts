import { createClient } from "https://esm.sh/@supabase/supabase-js@2?target=deno";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-getlate-signature",
};

interface WebhookPayload {
  event: string;
  postId: string;
  status?: "published" | "failed" | "scheduled";
  platform?: string;
  platformPostId?: string;
  error?: string;
  partialResults?: Array<{ platform: string; success: boolean; error?: string }>;
  accountId?: string;
  analytics?: {
    views?: number;
    likes?: number;
    comments?: number;
    shares?: number;
    reach?: number;
  };
  timestamp: string;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !supabaseServiceKey) {
      console.error("Missing Supabase configuration");
      return new Response(
        JSON.stringify({ error: "Server configuration error" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const payload: WebhookPayload = await req.json();
    console.log("Received webhook:", payload.event, payload.postId);

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    switch (payload.event) {
      case "post.published": {
        const { error: updateError } = await supabase
          .from("scheduled_posts")
          .update({
            status: "published",
            platform_post_id: payload.platformPostId,
            updated_at: new Date().toISOString(),
          })
          .eq("getlate_post_id", payload.postId);

        if (updateError) {
          console.error("Failed to update post status:", updateError);
        } else {
          console.log("Post marked as published:", payload.postId);
        }
        break;
      }

      case "post.failed": {
        const { error: updateError } = await supabase
          .from("scheduled_posts")
          .update({
            status: "failed",
            error_message: payload.error || "Unknown error",
            updated_at: new Date().toISOString(),
          })
          .eq("getlate_post_id", payload.postId);

        if (updateError) {
          console.error("Failed to update post status:", updateError);
        } else {
          console.log("Post marked as failed:", payload.postId);
        }
        break;
      }

      case "post.partial": {
        // Partial publish - some platforms succeeded, some failed
        const successPlatforms = payload.partialResults?.filter(r => r.success).map(r => r.platform) || [];
        const failedPlatforms = payload.partialResults?.filter(r => !r.success) || [];
        
        const errorMessage = failedPlatforms.length > 0
          ? `Partial: Failed on ${failedPlatforms.map(f => `${f.platform}: ${f.error}`).join(", ")}`
          : "Partial publish";

        const { error: updateError } = await supabase
          .from("scheduled_posts")
          .update({
            status: "failed", // Mark as failed so user can retry
            error_message: errorMessage,
            updated_at: new Date().toISOString(),
          })
          .eq("getlate_post_id", payload.postId);

        if (updateError) {
          console.error("Failed to update partial post:", updateError);
        } else {
          console.log("Post marked as partial:", payload.postId, `Success: ${successPlatforms.join(", ")}`);
        }
        break;
      }

      case "post.scheduled": {
        // Post was successfully scheduled
        console.log("Post scheduled:", payload.postId);
        break;
      }

      case "account.disconnected": {
        // Token expired or account disconnected
        console.log("Account disconnected:", payload.accountId);
        // Could notify user or mark account as inactive
        break;
      }

      case "analytics.updated": {
        const { data: post, error: postError } = await supabase
          .from("scheduled_posts")
          .select("id, user_id")
          .eq("getlate_post_id", payload.postId)
          .single();

        if (postError || !post) {
          console.error("Failed to find post for analytics:", postError);
          break;
        }

        const { error: statsError } = await supabase
          .from("post_statistics")
          .upsert({
            scheduled_post_id: post.id,
            user_id: post.user_id,
            views: payload.analytics?.views || 0,
            likes: payload.analytics?.likes || 0,
            comments: payload.analytics?.comments || 0,
            shares: payload.analytics?.shares || 0,
            reach: payload.analytics?.reach || 0,
            fetched_at: new Date().toISOString(),
          }, {
            onConflict: "scheduled_post_id",
          });

        if (statsError) {
          console.error("Failed to update analytics:", statsError);
        } else {
          console.log("Analytics updated for post:", payload.postId);
        }
        break;
      }

      default:
        console.log("Unhandled webhook event:", payload.event);
    }

    return new Response(
      JSON.stringify({ received: true }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Webhook error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
