import { createClient } from "https://esm.sh/@supabase/supabase-js@2?target=deno";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface PublishRequest {
  content: string;
  mediaUrls?: string[];
  platforms: Array<{
    platform: "instagram" | "tiktok" | "facebook";
    accountId: string;
  }>;
  scheduledFor?: string; // ISO timestamp for scheduling
  contentType?: "post" | "story" | "reel";
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const getlateApiKey = Deno.env.get("GETLATE_API_KEY");

    if (!getlateApiKey) {
      console.error("GETLATE_API_KEY not configured");
      return new Response(
        JSON.stringify({ error: "Getlate integration not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Authenticate user
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(supabaseUrl!, supabaseAnonKey!, {
      global: { headers: { Authorization: authHeader } },
    });

    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await supabase.auth.getClaims(token);

    if (claimsError || !claimsData?.claims) {
      console.error("Auth error:", claimsError);
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const userId = claimsData.claims.sub;
    console.log("User authenticated:", userId);

    // Parse request body
    const body: PublishRequest = await req.json();
    const { content, mediaUrls, platforms, scheduledFor, contentType } = body;

    if (!content && (!mediaUrls || mediaUrls.length === 0)) {
      return new Response(
        JSON.stringify({ error: "Content or media is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!platforms || platforms.length === 0) {
      return new Response(
        JSON.stringify({ error: "At least one platform is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Publishing to platforms:", platforms.map(p => p.platform).join(", "));

    // Build Getlate API request
    const getlatePayload: Record<string, unknown> = {
      content: content || "",
      platforms: platforms.map(p => ({
        platform: p.platform,
        accountId: p.accountId,
        ...(contentType === "story" && { contentType: "story" }),
        ...(contentType === "reel" && { contentType: "reel" }),
      })),
    };

    // Add media items if provided - detect type from URL extension
    if (mediaUrls && mediaUrls.length > 0) {
      getlatePayload.mediaItems = mediaUrls.map(url => {
        const lowerUrl = url.toLowerCase();
        let type = "image"; // default
        if (lowerUrl.includes(".mp4") || lowerUrl.includes(".mov") || lowerUrl.includes(".webm") || lowerUrl.includes(".avi")) {
          type = "video";
        }
        return { url, type };
      });
    }

    // Schedule or publish now
    if (scheduledFor) {
      getlatePayload.scheduledFor = scheduledFor;
      getlatePayload.publishNow = false;
    } else {
      getlatePayload.publishNow = true;
    }

    console.log("Sending to Getlate API...");

    // Call Getlate API
    const getlateResponse = await fetch("https://getlate.dev/api/v1/posts", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${getlateApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(getlatePayload),
    });

    const responseText = await getlateResponse.text();
    console.log("Getlate response status:", getlateResponse.status);

    if (!getlateResponse.ok) {
      console.error("Getlate API error:", responseText);
      return new Response(
        JSON.stringify({ 
          error: "Failed to publish", 
          details: responseText 
        }),
        { status: getlateResponse.status, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const result = JSON.parse(responseText);
    console.log("Post published successfully:", result);

    // Save scheduled posts to local database for each platform
    const getlatePostId = result.post?._id || result._id || result.id || result.postId;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    
    if (serviceRoleKey) {
      const adminClient = createClient(supabaseUrl!, serviceRoleKey);
      
      for (const platformInfo of platforms) {
        // Look up the social account to get the proper UUID
        const { data: socialAccount } = await adminClient
          .from("social_accounts")
          .select("id")
          .eq("user_id", userId)
          .eq("id", platformInfo.accountId)
          .maybeSingle();
        
        if (socialAccount) {
          const scheduledAt = scheduledFor || new Date().toISOString();
          const status = scheduledFor ? "scheduled" : "publishing";
          
          const { error: insertError } = await adminClient
            .from("scheduled_posts")
            .insert({
              user_id: userId,
              social_account_id: socialAccount.id,
              scheduled_at: scheduledAt,
              status: status,
              caption: content || "",
              getlate_post_id: getlatePostId,
            });
          
          if (insertError) {
            console.error("Error saving scheduled post:", insertError);
          } else {
            console.log("Saved scheduled post for platform:", platformInfo.platform);
          }
        }
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        postId: getlatePostId,
        data: result 
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Getlate publish error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
