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
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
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

    // Get current user properly
    const { data: { user }, error: userError } = await supabase.auth.getUser();

    if (userError || !user) {
      console.error("Auth error:", userError);
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const userId = user.id;
    console.log("Fetching connected accounts for user:", userId);

    // Get user's profile ID from our database first
    const { data: userProfile } = await supabase
      .from("social_profiles")
      .select("getlate_profile_id")
      .eq("user_id", userId)
      .not("getlate_profile_id", "is", null)
      .limit(1)
      .single();

    const profileId = userProfile?.getlate_profile_id;
    console.log("User's Getlate profile ID:", profileId);

    // Fetch accounts from Getlate API using /api/v1/accounts with profileId
    // SECURITY: We MUST have a profileId to filter accounts by user.
    // Without it, the Getlate API would return ALL accounts across all users — a critical data leak.
    if (!profileId) {
      console.log("No Getlate profile found for user:", userId, "- returning empty accounts for security");
      return new Response(
        JSON.stringify({ accounts: [] }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Fetching accounts from Getlate API...");
    const accountsUrl = `https://getlate.dev/api/v1/accounts?profileId=${profileId}`;
    console.log("Fetching from:", accountsUrl);
    
    const accountsResponse = await fetch(accountsUrl, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${getlateApiKey}`,
        "Content-Type": "application/json",
      },
    });

    const accountsText = await accountsResponse.text();
    console.log("Getlate accounts response status:", accountsResponse.status);
    console.log("Getlate accounts response:", accountsText.substring(0, 1000));

    if (!accountsResponse.ok) {
      console.error("Failed to fetch accounts from Getlate, status:", accountsResponse.status);
      
      // Try the API v1 endpoint as fallback
      console.log("Trying fallback endpoint /api/v1/profiles...");
      const profilesResponse = await fetch("https://getlate.dev/api/v1/profiles", {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${getlateApiKey}`,
          "Content-Type": "application/json",
        },
      });

      if (!profilesResponse.ok) {
        console.error("Profiles endpoint also failed");
        return new Response(
          JSON.stringify({ accounts: [] }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const profilesData = await profilesResponse.json();
      const profiles = profilesData.profiles || profilesData.data || profilesData;
      console.log("Fetched profiles:", JSON.stringify(profiles).substring(0, 500));
      
      // Profiles don't contain embedded accounts in Getlate API
      // Return empty accounts but save the profile for future use
      if (Array.isArray(profiles) && profiles.length > 0) {
        const firstProfile = profiles[0];
        const profileId = firstProfile._id || firstProfile.id;
        
        if (profileId) {
          // Check if profile already exists for this user
          const { data: existingProfile } = await supabase
            .from("social_profiles")
            .select("id")
            .eq("user_id", userId)
            .eq("getlate_profile_id", profileId)
            .single();
            
          if (!existingProfile) {
            await supabase.from("social_profiles").insert({
              user_id: userId,
              name: firstProfile.name || "Default Profile",
              getlate_profile_id: profileId,
            });
            console.log("Saved Getlate profile to DB");
          }
        }
      }

      return new Response(
        JSON.stringify({ accounts: [] }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Parse the accounts response
    const accountsData = JSON.parse(accountsText);
    const accounts = accountsData.accounts || accountsData.data || accountsData;
    
    console.log("Found accounts:", Array.isArray(accounts) ? accounts.length : 0);
    console.log("Accounts data:", JSON.stringify(accounts).substring(0, 500));

    // Create admin client for upserting social_accounts
    const adminClient = serviceRoleKey 
      ? createClient(supabaseUrl!, serviceRoleKey)
      : null;

    // Transform accounts and sync to local database
    const transformedAccounts = [];
    
    for (const acc of (Array.isArray(accounts) ? accounts : [])) {
      const getlateId = acc._id || acc.id;
      const platform = acc.platform?.toLowerCase() || 'unknown';
      const username = acc.username || acc.displayName || acc.name || getlateId;
      const displayName = acc.displayName || acc.username;
      const profilePictureUrl = acc.profilePictureUrl || acc.profileUrl || acc.avatar;
      
      // Sync to local social_accounts table using getlate ID as platform_user_id
      if (adminClient && getlateId) {
        // Check if account exists
        const { data: existingAccount } = await adminClient
          .from("social_accounts")
          .select("id")
          .eq("user_id", userId)
          .eq("platform_user_id", getlateId)
          .maybeSingle();
        
        let localId = existingAccount?.id;
        
        if (!localId) {
          // Insert new account - need to map platform to valid enum
          const validPlatforms = ['instagram', 'tiktok', 'facebook'];
          const platformEnum = validPlatforms.includes(platform) ? platform : 'instagram';
          
          const { data: newAccount, error: insertError } = await adminClient
            .from("social_accounts")
            .insert({
              user_id: userId,
              platform: platformEnum,
              platform_user_id: getlateId,
              platform_username: username,
              profile_picture_url: profilePictureUrl,
            })
            .select("id")
            .single();
          
          if (insertError) {
            console.error("Error syncing account to local DB:", insertError);
          } else {
            localId = newAccount?.id;
            console.log("Synced new account to local DB:", localId);
          }
        } else {
          // Update existing account
          await adminClient
            .from("social_accounts")
            .update({
              platform_username: username,
              profile_picture_url: profilePictureUrl,
              updated_at: new Date().toISOString(),
            })
            .eq("id", localId);
        }
        
        transformedAccounts.push({
          id: localId || getlateId, // Use local UUID if available
          getlateId: getlateId, // Keep Getlate ID for API calls
          platform: platform,
          username: username,
          displayName: displayName,
          profilePictureUrl: profilePictureUrl,
          isActive: acc.isActive !== false,
          profileId: acc.profileId?._id || acc.profileId?.id || acc.profileId,
        });
      } else {
        transformedAccounts.push({
          id: getlateId,
          getlateId: getlateId,
          platform: platform,
          username: username,
          displayName: displayName,
          profilePictureUrl: profilePictureUrl,
          isActive: acc.isActive !== false,
          profileId: acc.profileId?._id || acc.profileId?.id || acc.profileId,
        });
      }
    }

    return new Response(
      JSON.stringify({ accounts: transformedAccounts }),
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
