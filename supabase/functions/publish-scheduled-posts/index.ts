import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4?target=deno";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ScheduledPost {
  id: string;
  user_id: string;
  project_id: string | null;
  social_account_id: string;
  caption: string | null;
  scheduled_at: string;
  social_account: {
    id: string;
    platform: "instagram" | "facebook" | "tiktok";
    access_token: string;
    platform_user_id: string;
  };
  project: {
    id: string;
    result_url: string | null;
    content_type: "image" | "video";
  } | null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("Starting scheduled post publishing...");

    // Verify this is an internal cron call by checking for service role key in Authorization header
    // SECURITY: Only accept service role key - anon key is publicly visible and should not be used
    const authHeader = req.headers.get("Authorization");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    
    // Strict comparison: Only accept Bearer token with service role key
    const isValidInternalCall = authHeader === `Bearer ${supabaseServiceKey}`;

    if (!isValidInternalCall) {
      console.error("Unauthorized access attempt to publish-scheduled-posts");
      return new Response(
        JSON.stringify({ error: "Unauthorized - Internal use only" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Find posts that are due for publishing (scheduled_at <= now and status = 'scheduled')
    const now = new Date().toISOString();
    console.log("Checking for posts scheduled before:", now);

    const { data: posts, error: fetchError } = await supabase
      .from("scheduled_posts")
      .select(`
        id,
        user_id,
        project_id,
        social_account_id,
        caption,
        scheduled_at,
        social_account:social_accounts(
          id,
          platform,
          access_token,
          platform_user_id
        ),
        project:projects(
          id,
          result_url,
          content_type
        )
      `)
      .eq("status", "scheduled")
      .lte("scheduled_at", now)
      .limit(10);

    if (fetchError) {
      console.error("Error fetching scheduled posts:", fetchError);
      throw fetchError;
    }

    if (!posts || posts.length === 0) {
      console.log("No posts ready for publishing");
      return new Response(JSON.stringify({ message: "No posts to publish", published: 0 }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log(`Found ${posts.length} posts to publish`);

    const results = [];

    for (const post of posts as unknown as ScheduledPost[]) {
      try {
        console.log(`Processing post ${post.id} for platform ${post.social_account?.platform}`);

        // Mark as publishing
        await supabase
          .from("scheduled_posts")
          .update({ status: "publishing", updated_at: new Date().toISOString() })
          .eq("id", post.id);

        if (!post.social_account) {
          throw new Error("Social account not found");
        }

        if (!post.project?.result_url) {
          throw new Error("Project result URL not found");
        }

        let platformPostId: string | null = null;

        // Publish based on platform
        switch (post.social_account.platform) {
          case "instagram":
            platformPostId = await publishToInstagram(
              post.social_account.access_token,
              post.social_account.platform_user_id,
              post.project.result_url,
              post.project.content_type,
              post.caption
            );
            break;

          case "facebook":
            platformPostId = await publishToFacebook(
              post.social_account.access_token,
              post.social_account.platform_user_id,
              post.project.result_url,
              post.project.content_type,
              post.caption
            );
            break;

          case "tiktok":
            platformPostId = await publishToTikTok(
              post.social_account.access_token,
              post.project.result_url,
              post.caption
            );
            break;

          default:
            throw new Error(`Unsupported platform: ${post.social_account.platform}`);
        }

        // Mark as published
        await supabase
          .from("scheduled_posts")
          .update({
            status: "published",
            platform_post_id: platformPostId,
            updated_at: new Date().toISOString(),
          })
          .eq("id", post.id);

        console.log(`Successfully published post ${post.id}`);
        results.push({ id: post.id, status: "published", platformPostId });

      } catch (publishError) {
        console.error(`Failed to publish post ${post.id}:`, publishError);

        // Mark as failed
        await supabase
          .from("scheduled_posts")
          .update({
            status: "failed",
            error_message: publishError instanceof Error ? publishError.message : "Unknown error",
            updated_at: new Date().toISOString(),
          })
          .eq("id", post.id);

        results.push({ id: post.id, status: "failed", error: publishError instanceof Error ? publishError.message : "Unknown error" });
      }
    }

    console.log("Publishing complete. Results:", results);

    return new Response(JSON.stringify({ message: "Publishing complete", results, published: results.filter(r => r.status === "published").length }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("Error in publish-scheduled-posts:", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

// Instagram Publishing using Content Publishing API
// https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/content-publishing
async function publishToInstagram(
  accessToken: string,
  igUserId: string,
  mediaUrl: string,
  contentType: "image" | "video",
  caption: string | null
): Promise<string> {
  console.log(`Publishing ${contentType} to Instagram...`);

  // Step 1: Create media container
  const containerUrl = new URL(`https://graph.facebook.com/v19.0/${igUserId}/media`);

  const containerParams: Record<string, string> = {
    access_token: accessToken,
  };

  if (contentType === "video") {
    containerParams.media_type = "REELS";
    containerParams.video_url = mediaUrl;
  } else {
    containerParams.image_url = mediaUrl;
  }

  if (caption) {
    containerParams.caption = caption;
  }

  const containerResponse = await fetch(containerUrl.toString(), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(containerParams),
  });

  const containerData = await containerResponse.json();

  if (!containerResponse.ok || containerData.error) {
    console.error("Instagram container creation failed:", containerData);
    throw new Error(containerData.error?.message || "Failed to create Instagram media container");
  }

  const containerId = containerData.id;
  console.log("Instagram container created:", containerId);

  // Step 2: Wait for video processing (if video)
  if (contentType === "video") {
    await waitForInstagramMediaReady(accessToken, containerId);
  }

  // Step 3: Publish the media
  const publishUrl = new URL(`https://graph.facebook.com/v19.0/${igUserId}/media_publish`);

  const publishResponse = await fetch(publishUrl.toString(), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      creation_id: containerId,
      access_token: accessToken,
    }),
  });

  const publishData = await publishResponse.json();

  if (!publishResponse.ok || publishData.error) {
    console.error("Instagram publish failed:", publishData);
    throw new Error(publishData.error?.message || "Failed to publish to Instagram");
  }

  console.log("Instagram post published:", publishData.id);
  return publishData.id;
}

async function waitForInstagramMediaReady(accessToken: string, containerId: string, maxAttempts = 30): Promise<void> {
  console.log("Waiting for Instagram media to be ready...");

  for (let i = 0; i < maxAttempts; i++) {
    const statusUrl = `https://graph.facebook.com/v19.0/${containerId}?fields=status_code&access_token=${accessToken}`;
    const statusResponse = await fetch(statusUrl);
    const statusData = await statusResponse.json();

    console.log(`Media status check ${i + 1}:`, statusData.status_code);

    if (statusData.status_code === "FINISHED") {
      console.log("Media is ready for publishing");
      return;
    }

    if (statusData.status_code === "ERROR") {
      throw new Error("Instagram media processing failed");
    }

    // Wait 2 seconds before checking again
    await new Promise(resolve => setTimeout(resolve, 2000));
  }

  throw new Error("Instagram media processing timed out");
}

// Facebook Publishing
async function publishToFacebook(
  accessToken: string,
  pageId: string,
  mediaUrl: string,
  contentType: "image" | "video",
  caption: string | null
): Promise<string> {
  console.log(`Publishing ${contentType} to Facebook page ${pageId}...`);

  let endpoint: string;
  const params: Record<string, string> = {
    access_token: accessToken,
  };

  if (contentType === "video") {
    endpoint = `https://graph.facebook.com/v19.0/${pageId}/videos`;
    params.file_url = mediaUrl;
    if (caption) params.description = caption;
  } else {
    endpoint = `https://graph.facebook.com/v19.0/${pageId}/photos`;
    params.url = mediaUrl;
    if (caption) params.caption = caption;
  }

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });

  const data = await response.json();

  if (!response.ok || data.error) {
    console.error("Facebook publish failed:", data);
    throw new Error(data.error?.message || "Failed to publish to Facebook");
  }

  console.log("Facebook post published:", data.id || data.post_id);
  return data.id || data.post_id;
}

// TikTok Publishing using Video Publish API
// https://developers.tiktok.com/doc/content-posting-api-overview
async function publishToTikTok(
  accessToken: string,
  videoUrl: string,
  caption: string | null
): Promise<string> {
  console.log("Publishing video to TikTok...");

  // Step 1: Initialize video upload
  const initResponse = await fetch("https://open.tiktokapis.com/v2/post/publish/video/init/", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      post_info: {
        title: caption || "",
        privacy_level: "PUBLIC_TO_EVERYONE",
        disable_duet: false,
        disable_comment: false,
        disable_stitch: false,
      },
      source_info: {
        source: "PULL_FROM_URL",
        video_url: videoUrl,
      },
    }),
  });

  const initData = await initResponse.json();

  if (!initResponse.ok || initData.error?.code) {
    console.error("TikTok init failed:", initData);
    throw new Error(initData.error?.message || "Failed to initialize TikTok upload");
  }

  const publishId = initData.data?.publish_id;
  console.log("TikTok publish initiated:", publishId);

  if (!publishId) {
    throw new Error("No publish_id returned from TikTok");
  }

  // Step 2: Check publish status (async process)
  // TikTok processes videos asynchronously, so we'll return the publish_id
  // The actual video will appear on TikTok once processing is complete
  return publishId;
}
