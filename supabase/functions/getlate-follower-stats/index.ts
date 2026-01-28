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
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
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

    // Get optional accountId filter
    const url = new URL(req.url);
    const accountId = url.searchParams.get("accountId");

    console.log("Fetching follower stats from Getlate...");

    // Fetch from Getlate API
    const getlateUrl = accountId 
      ? `https://getlate.dev/api/v1/accounts/${accountId}/follower-stats`
      : "https://getlate.dev/api/v1/accounts/follower-stats";

    const response = await fetch(getlateUrl, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${getlateApiKey}`,
        "Content-Type": "application/json",
      },
    });

    const responseText = await response.text();

    if (!response.ok) {
      console.error("Getlate follower stats error:", responseText);
      
      // Check if this is an "add-on required" error
      try {
        const errorData = JSON.parse(responseText);
        if (errorData.requiresAddon || errorData.error?.includes("add-on") || errorData.message?.includes("add-on")) {
          return new Response(
            JSON.stringify({ requiresAddon: true, stats: [] }),
            { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
      } catch {
        // Not JSON, continue with standard error
      }
      
      return new Response(
        JSON.stringify({ error: "Failed to fetch follower stats", details: responseText }),
        { status: response.status, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const stats = JSON.parse(responseText);

    // Store stats in database for historical tracking
    if (supabaseServiceKey && stats.data) {
      const serviceClient = createClient(supabaseUrl!, supabaseServiceKey);
      
      const statsToInsert = Array.isArray(stats.data) ? stats.data : [stats.data];
      
      for (const stat of statsToInsert) {
        if (stat.accountId && stat.followerCount !== undefined) {
          // Try to find local social_account by platform_user_id or similar
          const { data: localAccount } = await serviceClient
            .from("social_accounts")
            .select("id")
            .eq("user_id", userId)
            .eq("platform_user_id", stat.accountId)
            .single();

          if (localAccount) {
            await serviceClient.from("follower_stats").insert({
              user_id: userId,
              social_account_id: localAccount.id,
              follower_count: stat.followerCount || 0,
              following_count: stat.followingCount,
              posts_count: stat.postsCount,
              recorded_at: new Date().toISOString(),
            });
          }
        }
      }
    }

    console.log("Follower stats fetched successfully");

    return new Response(
      JSON.stringify({ stats: stats.data || stats }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Follower stats error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
