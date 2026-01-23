import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ProfileRequest {
  action: "create" | "update" | "delete" | "list" | "sync";
  profileId?: string;
  name?: string;
  description?: string;
  color?: string;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const getlateApiKey = Deno.env.get("GETLATE_API_KEY");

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
    const body: ProfileRequest = await req.json();
    const { action } = body;

    switch (action) {
      case "list": {
        const { data, error } = await supabase
          .from("social_profiles")
          .select(`
            *,
            social_accounts:social_accounts(id, platform, platform_username, profile_picture_url)
          `)
          .eq("user_id", userId)
          .order("created_at", { ascending: false });

        if (error) throw error;

        return new Response(
          JSON.stringify({ profiles: data }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "create": {
        if (!body.name) {
          return new Response(
            JSON.stringify({ error: "Profile name is required" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        // Optionally sync with Getlate
        let getlateProfileId: string | null = null;
        if (getlateApiKey) {
          try {
            const response = await fetch("https://getlate.dev/api/v1/profiles", {
              method: "POST",
              headers: {
                "Authorization": `Bearer ${getlateApiKey}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({ name: body.name, description: body.description }),
            });

            if (response.ok) {
              const data = await response.json();
              getlateProfileId = data.id || data.profileId;
            }
          } catch (err) {
            console.warn("Failed to create Getlate profile:", err);
          }
        }

        const { data, error } = await supabase
          .from("social_profiles")
          .insert({
            user_id: userId,
            name: body.name,
            description: body.description,
            color: body.color || "#6366f1",
            getlate_profile_id: getlateProfileId,
          })
          .select()
          .single();

        if (error) throw error;

        return new Response(
          JSON.stringify({ profile: data }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "update": {
        if (!body.profileId) {
          return new Response(
            JSON.stringify({ error: "profileId is required" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        const updates: Record<string, unknown> = {};
        if (body.name !== undefined) updates.name = body.name;
        if (body.description !== undefined) updates.description = body.description;
        if (body.color !== undefined) updates.color = body.color;

        const { data, error } = await supabase
          .from("social_profiles")
          .update(updates)
          .eq("id", body.profileId)
          .eq("user_id", userId)
          .select()
          .single();

        if (error) throw error;

        return new Response(
          JSON.stringify({ profile: data }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "delete": {
        if (!body.profileId) {
          return new Response(
            JSON.stringify({ error: "profileId is required" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        // Get profile to check for Getlate ID
        const { data: profile } = await supabase
          .from("social_profiles")
          .select("getlate_profile_id")
          .eq("id", body.profileId)
          .eq("user_id", userId)
          .single();

        if (profile?.getlate_profile_id && getlateApiKey) {
          // First, try to disconnect all accounts associated with this profile
          try {
            // Fetch accounts for this profile
            const accountsResponse = await fetch(
              `https://getlate.dev/api/v1/profiles/${profile.getlate_profile_id}/accounts`,
              {
                method: "GET",
                headers: {
                  "Authorization": `Bearer ${getlateApiKey}`,
                  "Content-Type": "application/json",
                },
              }
            );

            if (accountsResponse.ok) {
              const accountsData = await accountsResponse.json();
              const accounts = accountsData.accounts || accountsData.data || accountsData;

              // Disconnect each account
              if (Array.isArray(accounts)) {
                for (const account of accounts) {
                  const accountId = account._id || account.id;
                  if (accountId) {
                    try {
                      console.log(`Disconnecting account ${accountId}...`);
                      const disconnectResponse = await fetch(
                        `https://getlate.dev/api/v1/accounts/${accountId}`,
                        {
                          method: "DELETE",
                          headers: { "Authorization": `Bearer ${getlateApiKey}` },
                        }
                      );
                      console.log(`Disconnect response for ${accountId}:`, disconnectResponse.status);
                    } catch (accErr) {
                      console.warn(`Failed to disconnect account ${accountId}:`, accErr);
                    }
                  }
                }
              }
            }
          } catch (err) {
            console.warn("Failed to fetch/disconnect accounts:", err);
          }

          // Then delete the profile from Getlate
          try {
            console.log(`Deleting Getlate profile ${profile.getlate_profile_id}...`);
            await fetch(`https://getlate.dev/api/v1/profiles/${profile.getlate_profile_id}`, {
              method: "DELETE",
              headers: { "Authorization": `Bearer ${getlateApiKey}` },
            });
          } catch (err) {
            console.warn("Failed to delete Getlate profile:", err);
          }
        }

        // Delete local social accounts associated with this profile
        await supabase
          .from("social_accounts")
          .delete()
          .eq("profile_id", body.profileId)
          .eq("user_id", userId);

        // Delete the profile from local DB
        const { error } = await supabase
          .from("social_profiles")
          .delete()
          .eq("id", body.profileId)
          .eq("user_id", userId);

        if (error) throw error;

        return new Response(
          JSON.stringify({ success: true }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "sync": {
        // Sync profiles from Getlate
        if (!getlateApiKey) {
          return new Response(
            JSON.stringify({ error: "Getlate not configured" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        const response = await fetch("https://getlate.dev/api/v1/profiles", {
          method: "GET",
          headers: {
            "Authorization": `Bearer ${getlateApiKey}`,
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          const text = await response.text();
          return new Response(
            JSON.stringify({ error: "Failed to fetch profiles from Getlate", details: text }),
            { status: response.status, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        const getlateProfiles = await response.json();
        const profiles = getlateProfiles.data || getlateProfiles;

        // Upsert profiles
        for (const profile of profiles) {
          await supabase
            .from("social_profiles")
            .upsert({
              user_id: userId,
              name: profile.name,
              description: profile.description,
              getlate_profile_id: profile.id,
            }, {
              onConflict: "getlate_profile_id",
            });
        }

        return new Response(
          JSON.stringify({ success: true, synced: profiles.length }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      default:
        return new Response(
          JSON.stringify({ error: "Invalid action" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
    }
  } catch (error) {
    console.error("Profile error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
