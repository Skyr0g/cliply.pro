import { createClient } from "npm:@supabase/supabase-js@2";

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

    console.log("Fetching connected accounts from Getlate...");

    // First, get user's profile from database to get their getlate_profile_id
    const userId = claimsData.claims.sub as string;
    
    const { data: userProfile } = await supabase
      .from("social_profiles")
      .select("getlate_profile_id")
      .eq("user_id", userId)
      .not("getlate_profile_id", "is", null)
      .limit(1)
      .single();

    let profileId = userProfile?.getlate_profile_id;

    // If no profile in DB, check Getlate API for existing profiles
    if (!profileId) {
      console.log("No profile in DB, checking Getlate API...");
      const profilesResponse = await fetch("https://getlate.dev/api/v1/profiles", {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${getlateApiKey}`,
          "Content-Type": "application/json",
        },
      });

      if (profilesResponse.ok) {
        const profilesData = await profilesResponse.json();
        const profiles = profilesData.data || profilesData;
        
        if (Array.isArray(profiles) && profiles.length > 0) {
          // Use the first available profile
          const existingProfile = profiles[0];
          profileId = existingProfile._id || existingProfile.id;
          console.log("Found existing Getlate profile:", profileId);

          // Save to database for future use
          await supabase.from("social_profiles").upsert({
            user_id: userId,
            name: existingProfile.name || "Default Profile",
            getlate_profile_id: profileId,
          }, { onConflict: "getlate_profile_id" });
        }
      }
    }

    if (!profileId) {
      console.log("No Getlate profile found, returning empty accounts");
      return new Response(
        JSON.stringify({ accounts: [] }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Fetching accounts for profile:", profileId);

    // Fetch accounts from Getlate API for specific profile
    const getlateResponse = await fetch(`https://getlate.dev/api/v1/profiles/${profileId}/accounts`, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${getlateApiKey}`,
        "Content-Type": "application/json",
      },
    });

    const responseText = await getlateResponse.text();
    console.log("Getlate accounts response status:", getlateResponse.status);
    console.log("Getlate accounts response:", responseText);

    if (!getlateResponse.ok) {
      console.error("Getlate API error:", responseText);
      return new Response(
        JSON.stringify({ error: "Failed to fetch accounts", details: responseText }),
        { status: getlateResponse.status, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const accountsData = JSON.parse(responseText);
    const accounts = accountsData.data || accountsData.accounts || accountsData;
    console.log("Found accounts:", Array.isArray(accounts) ? accounts.length : 0);

    return new Response(
      JSON.stringify({ accounts: Array.isArray(accounts) ? accounts : [] }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Getlate accounts error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
