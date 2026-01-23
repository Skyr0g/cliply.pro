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

    const { data: { user }, error: userError } = await supabase.auth.getUser();

    if (userError || !user) {
      console.error("Auth error:", userError);
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const userId = user.id;

    // Parse request body
    const { platform } = await req.json();

    if (!platform || !["instagram", "facebook", "tiktok", "twitter", "linkedin", "youtube", "pinterest", "threads"].includes(platform)) {
      return new Response(
        JSON.stringify({ error: "Invalid platform" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Generating connect URL for platform:", platform);

    // Get or create a Getlate profile for this user
    let getlateProfileId: string | null = null;

    // First, check if user has an existing profile with getlate_profile_id
    const { data: existingProfile } = await supabase
      .from("social_profiles")
      .select("id, getlate_profile_id")
      .eq("user_id", userId)
      .not("getlate_profile_id", "is", null)
      .limit(1)
      .single();

    if (existingProfile?.getlate_profile_id) {
      getlateProfileId = existingProfile.getlate_profile_id;
      console.log("Using existing Getlate profile:", getlateProfileId);
    } else {
      // Create a new profile in Getlate
      console.log("Creating new Getlate profile for user");
      const createProfileResponse = await fetch("https://getlate.dev/api/v1/profiles", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${getlateApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          name: user.email || "Default Profile",
          description: "Auto-created profile"
        }),
      });

      const createProfileText = await createProfileResponse.text();
      console.log("Create profile response:", createProfileResponse.status, createProfileText);

      if (createProfileResponse.ok) {
        const profileData = JSON.parse(createProfileText);
        getlateProfileId = profileData.id || profileData.profileId || profileData.profile?.id;
        
        if (getlateProfileId) {
          // Save the profile to our database
          await supabase
            .from("social_profiles")
            .insert({
              user_id: userId,
              name: user.email || "Default Profile",
              getlate_profile_id: getlateProfileId,
            });
          console.log("Created and saved Getlate profile:", getlateProfileId);
        }
      } else {
        console.error("Failed to create Getlate profile:", createProfileText);
        return new Response(
          JSON.stringify({ error: "Failed to create profile", details: createProfileText }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    if (!getlateProfileId) {
      return new Response(
        JSON.stringify({ error: "Could not get or create Getlate profile" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Get the app URL for callback
    const appUrl = Deno.env.get("APP_URL") || "https://pxayccrpkroicfletlgg.lovable.app";
    const callbackUrl = `${appUrl}/dashboard?tab=social&connected=${platform}`;

    // Call Getlate API to get the OAuth connect URL with profile_id
    const connectUrl = `https://getlate.dev/api/v1/connect/${platform}?profile_id=${getlateProfileId}&redirect_url=${encodeURIComponent(callbackUrl)}`;
    console.log("Calling Getlate connect API:", connectUrl);

    const getlateResponse = await fetch(connectUrl, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${getlateApiKey}`,
        "Content-Type": "application/json",
      },
    });

    const responseText = await getlateResponse.text();
    console.log("Getlate connect response status:", getlateResponse.status);
    console.log("Getlate connect response:", responseText);

    if (!getlateResponse.ok) {
      console.error("Getlate connect API error:", responseText);
      return new Response(
        JSON.stringify({ error: "Failed to get connect URL", details: responseText }),
        { status: getlateResponse.status, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const connectData = JSON.parse(responseText);
    const oauthUrl = connectData.url || connectData.connectUrl || connectData.redirect_url || connectData.oauth_url;

    console.log("OAuth URL received:", oauthUrl);

    return new Response(
      JSON.stringify({ url: oauthUrl }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Getlate connect error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});