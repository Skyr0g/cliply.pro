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
    const { platform, callbackOrigin } = await req.json();

    if (!platform || !["instagram", "facebook", "tiktok", "twitter", "linkedin", "youtube", "pinterest", "threads"].includes(platform)) {
      return new Response(
        JSON.stringify({ error: "Invalid platform" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Generating connect URL for platform:", platform);

    // Get or create a Getlate profile for this user
    let getlateProfileId: string | null = null;

    // First, check if user has an existing profile with getlate_profile_id in our DB
    const { data: existingProfile } = await supabase
      .from("social_profiles")
      .select("id, getlate_profile_id")
      .eq("user_id", userId)
      .not("getlate_profile_id", "is", null)
      .limit(1)
      .single();

    if (existingProfile?.getlate_profile_id) {
      getlateProfileId = existingProfile.getlate_profile_id;
      console.log("Using existing Getlate profile from DB:", getlateProfileId);
    } else {
      // Check if there are existing profiles in Getlate API that we can use
      console.log("Checking for existing profiles in Getlate API...");
      const listProfilesResponse = await fetch("https://getlate.dev/api/v1/profiles", {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${getlateApiKey}`,
          "Content-Type": "application/json",
        },
      });

      if (listProfilesResponse.ok) {
        const profilesData = await listProfilesResponse.json();
        const profiles = profilesData.profiles || profilesData.data || profilesData || [];
        
        console.log("Found Getlate profiles:", profiles.length);
        
        if (Array.isArray(profiles) && profiles.length > 0) {
          // Use the first available profile
          const firstProfile = profiles[0];
          getlateProfileId = firstProfile._id || firstProfile.id || firstProfile.profileId;
          console.log("Using existing Getlate profile:", getlateProfileId, "from:", JSON.stringify(firstProfile));
          
          // Save to our database for future use
          if (getlateProfileId) {
            await supabase
              .from("social_profiles")
              .upsert({
                user_id: userId,
                name: firstProfile.name || "Default Profile",
                getlate_profile_id: getlateProfileId,
              }, {
                onConflict: "getlate_profile_id",
              });
          }
        }
      }

      // If still no profile, try to create one
      if (!getlateProfileId) {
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
          // Handle MongoDB-style _id field from Getlate API
          getlateProfileId = profileData.profile?._id || profileData.profile?.id || profileData._id || profileData.id || profileData.profileId;
          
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
          // Don't fail here - try to use existing profiles
        }
      }
    }

    if (!getlateProfileId) {
      return new Response(
        JSON.stringify({ error: "Could not get or create Getlate profile" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Use the callback origin from the request, or fall back to APP_URL or default
    const appUrl = callbackOrigin || Deno.env.get("APP_URL") || "https://pixel-perfect-clone-8798.lovable.app";
    const callbackUrl = `${appUrl}/studio?connected=${platform}`;

    console.log("Using callback URL:", callbackUrl);

    // Call Getlate API to get the OAuth connect URL with profileId
    const connectUrl = `https://getlate.dev/api/v1/connect/${platform}?profileId=${getlateProfileId}&redirect_url=${encodeURIComponent(callbackUrl)}`;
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
    const oauthUrl = connectData.authUrl || connectData.url || connectData.connectUrl || connectData.redirect_url || connectData.oauth_url;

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