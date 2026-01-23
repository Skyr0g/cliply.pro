import { createClient } from "https://esm.sh/@supabase/supabase-js@2?target=deno";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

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

    // Get post ID from request
    const { postId, getlatePostId } = await req.json();

    if (!postId && !getlatePostId) {
      return new Response(
        JSON.stringify({ error: "postId or getlatePostId is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // If we have a local postId, verify ownership and get getlate ID
    let targetGetlateId = getlatePostId;
    if (postId) {
      const { data: post, error: postError } = await supabase
        .from("scheduled_posts")
        .select("getlate_post_id, user_id, status")
        .eq("id", postId)
        .single();

      if (postError || !post) {
        return new Response(
          JSON.stringify({ error: "Post not found" }),
          { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      if (post.user_id !== userId) {
        return new Response(
          JSON.stringify({ error: "Unauthorized" }),
          { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      if (post.status !== "failed") {
        return new Response(
          JSON.stringify({ error: "Only failed posts can be retried" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      targetGetlateId = post.getlate_post_id;
    }

    if (!targetGetlateId) {
      return new Response(
        JSON.stringify({ error: "No getlate post ID found for retry" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Retrying post:", targetGetlateId);

    // Call Getlate retry endpoint
    const retryResponse = await fetch(`https://getlate.dev/api/v1/posts/${targetGetlateId}/retry`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${getlateApiKey}`,
        "Content-Type": "application/json",
      },
    });

    const responseText = await retryResponse.text();

    if (!retryResponse.ok) {
      console.error("Getlate retry error:", responseText);
      return new Response(
        JSON.stringify({ error: "Failed to retry post", details: responseText }),
        { status: retryResponse.status, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Update local post status to publishing
    if (postId) {
      await supabase
        .from("scheduled_posts")
        .update({ status: "publishing", error_message: null, updated_at: new Date().toISOString() })
        .eq("id", postId);
    }

    const result = JSON.parse(responseText);
    console.log("Retry initiated successfully");

    return new Response(
      JSON.stringify({ success: true, data: result }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Retry error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
