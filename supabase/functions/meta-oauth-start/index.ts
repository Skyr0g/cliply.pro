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
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY");
    const META_APP_ID = Deno.env.get("META_APP_ID");

    if (!META_APP_ID) {
      console.error("META_APP_ID not configured");
      return new Response(
        JSON.stringify({ error: "Meta integration not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Get user from auth header
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Authorization required" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(SUPABASE_URL!, SUPABASE_ANON_KEY!, {
      global: { headers: { Authorization: authHeader } },
    });

    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      console.error("Auth error:", authError);
      return new Response(
        JSON.stringify({ error: "Invalid authorization" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Parse request body
    const { platform } = await req.json();

    if (!platform || !["instagram", "facebook"].includes(platform)) {
      return new Response(
        JSON.stringify({ error: "Invalid platform. Must be 'instagram' or 'facebook'" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Starting Meta OAuth for:", { userId: user.id, platform });

    // Create state parameter with user info
    const state = btoa(JSON.stringify({
      user_id: user.id,
      platform,
    }));

    const redirectUri = `${SUPABASE_URL}/functions/v1/meta-oauth-callback`;

    // Define scopes based on platform
    let scopes: string[];
    if (platform === "instagram") {
      scopes = [
        "instagram_basic",
        "instagram_content_publish",
        "instagram_manage_insights",
        "pages_show_list",
        "pages_read_engagement",
        "business_management",
      ];
    } else {
      // Facebook
      scopes = [
        "pages_show_list",
        "pages_read_engagement",
        "pages_manage_posts",
        "pages_read_user_content",
        "business_management",
      ];
    }

    // Build OAuth URL
    const oauthUrl = new URL("https://www.facebook.com/v24.0/dialog/oauth");
    oauthUrl.searchParams.set("client_id", META_APP_ID);
    oauthUrl.searchParams.set("redirect_uri", redirectUri);
    oauthUrl.searchParams.set("state", state);
    oauthUrl.searchParams.set("scope", scopes.join(","));
    oauthUrl.searchParams.set("response_type", "code");

    console.log("OAuth URL generated successfully");

    return new Response(
      JSON.stringify({ url: oauthUrl.toString() }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Meta OAuth start error:", error);
    return new Response(
      JSON.stringify({ error: "Failed to start OAuth flow" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
