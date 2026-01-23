import { createClient } from "https://esm.sh/@supabase/supabase-js@2?target=deno";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface BulkPost {
  content: string;
  mediaUrl?: string;
  platforms: string[]; // Platform names
  accountIds: string[]; // Account IDs for each platform
  scheduledFor?: string; // ISO timestamp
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
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const userId = claimsData.claims.sub;

    // Parse request - expecting array of posts or CSV data
    const body = await req.json();
    const posts: BulkPost[] = body.posts;

    if (!posts || !Array.isArray(posts) || posts.length === 0) {
      return new Response(
        JSON.stringify({ error: "posts array is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (posts.length > 100) {
      return new Response(
        JSON.stringify({ error: "Maximum 100 posts per bulk upload" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Processing bulk upload of ${posts.length} posts`);

    const results: Array<{ index: number; success: boolean; postId?: string; error?: string }> = [];

    // Process each post
    for (let i = 0; i < posts.length; i++) {
      const post = posts[i];

      try {
        // Build platforms array
        const platforms = post.platforms.map((platform, idx) => ({
          platform: platform.toLowerCase(),
          accountId: post.accountIds[idx] || post.accountIds[0],
          ...(post.contentType && { contentType: post.contentType }),
        }));

        const getlatePayload: Record<string, unknown> = {
          content: post.content || "",
          platforms,
        };

        if (post.mediaUrl) {
          getlatePayload.mediaItems = [{ url: post.mediaUrl }];
        }

        if (post.scheduledFor) {
          getlatePayload.scheduledFor = post.scheduledFor;
          getlatePayload.publishNow = false;
        } else {
          getlatePayload.publishNow = true;
        }

        const response = await fetch("https://getlate.dev/api/v1/posts", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${getlateApiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(getlatePayload),
        });

        const responseText = await response.text();

        if (response.ok) {
          const data = JSON.parse(responseText);
          results.push({ index: i, success: true, postId: data.id || data.postId });
        } else {
          results.push({ index: i, success: false, error: responseText });
        }
      } catch (err) {
        results.push({ index: i, success: false, error: String(err) });
      }
    }

    const successCount = results.filter(r => r.success).length;
    const failCount = results.filter(r => !r.success).length;

    console.log(`Bulk upload complete: ${successCount} success, ${failCount} failed`);

    return new Response(
      JSON.stringify({
        success: true,
        total: posts.length,
        successful: successCount,
        failed: failCount,
        results,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Bulk upload error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
