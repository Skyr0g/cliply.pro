import { createClient } from "https://esm.sh/@supabase/supabase-js@2?target=deno";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface TokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  refresh_expires_in: number;
  open_id: string;
  scope: string;
  token_type: string;
}

interface TikTokUserInfo {
  open_id: string;
  union_id?: string;
  avatar_url?: string;
  avatar_url_100?: string;
  avatar_large_url?: string;
  display_name?: string;
  bio_description?: string;
  profile_deep_link?: string;
  is_verified?: boolean;
  username?: string;
  follower_count?: number;
  following_count?: number;
  likes_count?: number;
  video_count?: number;
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("TikTok OAuth callback received");

    const url = new URL(req.url);
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    const error = url.searchParams.get("error");
    const errorDescription = url.searchParams.get("error_description");

    // Handle errors from TikTok
    if (error) {
      console.error("TikTok OAuth error:", error, errorDescription);
      return redirectWithError(`TikTok error: ${errorDescription || error}`);
    }

    if (!code || !state) {
      console.error("Missing code or state parameter");
      return redirectWithError("Missing authorization parameters");
    }

    // Decode state
    let stateData: { user_id: string; platform: string };
    try {
      stateData = JSON.parse(atob(state));
      console.log("State decoded:", stateData);
    } catch (e) {
      console.error("Failed to decode state:", e);
      return redirectWithError("Invalid state parameter");
    }

    const { user_id } = stateData;

    // Get environment variables
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const tiktokClientKey = Deno.env.get("TIKTOK_CLIENT_KEY");
    const tiktokClientSecret = Deno.env.get("TIKTOK_CLIENT_SECRET");

    if (!supabaseUrl || !supabaseServiceKey) {
      console.error("Missing Supabase configuration");
      return redirectWithError("Server configuration error");
    }

    if (!tiktokClientKey || !tiktokClientSecret) {
      console.error("Missing TikTok configuration");
      return redirectWithError("TikTok integration not configured");
    }

    const redirectUri = `${supabaseUrl}/functions/v1/tiktok-oauth-callback`;

    // Exchange code for access token
    // https://developers.tiktok.com/doc/oauth-user-access-token-management
    console.log("Exchanging code for access token...");

    const tokenResponse = await fetch("https://open.tiktokapis.com/v2/oauth/token/", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        client_key: tiktokClientKey,
        client_secret: tiktokClientSecret,
        code: code,
        grant_type: "authorization_code",
        redirect_uri: redirectUri,
      }),
    });

    if (!tokenResponse.ok) {
      const errorText = await tokenResponse.text();
      console.error("Token exchange failed:", tokenResponse.status, errorText);
      return redirectWithError("Failed to exchange authorization code");
    }

    const tokenData = await tokenResponse.json();
    console.log("Token response received");

    if (tokenData.error) {
      console.error("Token error:", tokenData.error, tokenData.error_description);
      return redirectWithError(`Token error: ${tokenData.error_description || tokenData.error}`);
    }

    const accessToken = tokenData.access_token;
    const refreshToken = tokenData.refresh_token;
    const expiresIn = tokenData.expires_in;
    const openId = tokenData.open_id;

    if (!accessToken || !openId) {
      console.error("Missing token data:", tokenData);
      return redirectWithError("Invalid token response");
    }

    // Fetch user info
    // https://developers.tiktok.com/doc/tiktok-api-v2-get-user-info
    console.log("Fetching TikTok user info...");

    const userInfoResponse = await fetch(
      "https://open.tiktokapis.com/v2/user/info/?fields=open_id,union_id,avatar_url,display_name,username",
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    let username = openId;
    let profilePictureUrl: string | null = null;
    let displayName: string | null = null;

    if (userInfoResponse.ok) {
      const userInfoData = await userInfoResponse.json();
      console.log("User info received");

      if (userInfoData.data?.user) {
        const user = userInfoData.data.user as TikTokUserInfo;
        username = user.username || user.display_name || openId;
        displayName = user.display_name || user.username || null;
        profilePictureUrl = user.avatar_url || user.avatar_url_100 || null;
        console.log("TikTok user:", username);
      }
    } else {
      console.warn("Failed to fetch user info, using open_id as username");
    }

    // Calculate token expiry
    const tokenExpiresAt = new Date(Date.now() + expiresIn * 1000).toISOString();

    // Save to database using service role
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Check if account already exists
    const { data: existingAccount } = await supabase
      .from("social_accounts")
      .select("id")
      .eq("user_id", user_id)
      .eq("platform", "tiktok")
      .eq("platform_user_id", openId)
      .single();

    if (existingAccount) {
      // Update existing account
      console.log("Updating existing TikTok account");
      const { error: updateError } = await supabase
        .from("social_accounts")
        .update({
          access_token: accessToken,
          refresh_token: refreshToken,
          token_expires_at: tokenExpiresAt,
          platform_username: username,
          profile_picture_url: profilePictureUrl,
          updated_at: new Date().toISOString(),
        })
        .eq("id", existingAccount.id);

      if (updateError) {
        console.error("Failed to update account:", updateError);
        return redirectWithError("Failed to update account");
      }
    } else {
      // Insert new account
      console.log("Creating new TikTok account");
      const { error: insertError } = await supabase.from("social_accounts").insert({
        user_id: user_id,
        platform: "tiktok",
        platform_user_id: openId,
        platform_username: username,
        profile_picture_url: profilePictureUrl,
        access_token: accessToken,
        refresh_token: refreshToken,
        token_expires_at: tokenExpiresAt,
      });

      if (insertError) {
        console.error("Failed to insert account:", insertError);
        return redirectWithError("Failed to save account");
      }
    }

    console.log("TikTok account connected successfully");

    // Redirect back to app with success
    const appUrl = getAppUrl();
    return new Response(null, {
      status: 302,
      headers: {
        Location: `${appUrl}/dashboard?tab=social&connected=tiktok`,
      },
    });
  } catch (error) {
    console.error("TikTok OAuth callback error:", error);
    return redirectWithError("An unexpected error occurred");
  }
});

function getAppUrl(): string {
  const appUrl = Deno.env.get("APP_URL");
  if (!appUrl) {
    console.warn("APP_URL not configured, using fallback");
  }
  return appUrl || "https://pxayccrpkroicfletlgg.lovable.app";
}

function redirectWithError(message: string): Response {
  const appUrl = getAppUrl();
  const encodedMessage = encodeURIComponent(message);
  return new Response(null, {
    status: 302,
    headers: {
      Location: `${appUrl}/dashboard?tab=social&error=${encodedMessage}`,
    },
  });
}
