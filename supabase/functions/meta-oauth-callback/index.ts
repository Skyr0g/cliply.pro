import { createClient } from "https://esm.sh/@supabase/supabase-js@2?target=deno";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in?: number;
}

interface InstagramUser {
  id: string;
  username: string;
}

interface FacebookPage {
  id: string;
  name: string;
  access_token: string;
  instagram_business_account?: {
    id: string;
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    const error = url.searchParams.get("error");
    const errorDescription = url.searchParams.get("error_description");

    console.log("Meta OAuth callback received:", { 
      hasCode: !!code, 
      hasState: !!state, 
      error,
      errorDescription 
    });

    if (error) {
      console.error("OAuth error from Meta:", error, errorDescription);
      return redirectWithError(`Meta OAuth error: ${errorDescription || error}`);
    }

    if (!code || !state) {
      console.error("Missing code or state parameter");
      return redirectWithError("Missing authorization code or state");
    }

    // Parse state to get user_id and platform
    let stateData: { user_id: string; platform: string };
    try {
      stateData = JSON.parse(atob(state));
    } catch (e) {
      console.error("Failed to parse state:", e);
      return redirectWithError("Invalid state parameter");
    }

    const { user_id, platform } = stateData;
    console.log("State parsed:", { user_id, platform });

    const META_APP_ID = Deno.env.get("META_APP_ID");
    const META_APP_SECRET = Deno.env.get("META_APP_SECRET");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!META_APP_ID || !META_APP_SECRET) {
      console.error("Missing Meta app credentials");
      return redirectWithError("Server configuration error");
    }

    const redirectUri = `${SUPABASE_URL}/functions/v1/meta-oauth-callback`;

    // Exchange code for access token
    console.log("Exchanging code for access token...");
    const tokenUrl = new URL("https://graph.facebook.com/v19.0/oauth/access_token");
    tokenUrl.searchParams.set("client_id", META_APP_ID);
    tokenUrl.searchParams.set("client_secret", META_APP_SECRET);
    tokenUrl.searchParams.set("redirect_uri", redirectUri);
    tokenUrl.searchParams.set("code", code);

    const tokenResponse = await fetch(tokenUrl.toString());
    const tokenData: TokenResponse = await tokenResponse.json();

    if (!tokenResponse.ok || !tokenData.access_token) {
      console.error("Failed to get access token:", tokenData);
      return redirectWithError("Failed to get access token from Meta");
    }

    console.log("Access token obtained successfully");

    // Exchange for long-lived token
    console.log("Exchanging for long-lived token...");
    const longLivedUrl = new URL("https://graph.facebook.com/v19.0/oauth/access_token");
    longLivedUrl.searchParams.set("grant_type", "fb_exchange_token");
    longLivedUrl.searchParams.set("client_id", META_APP_ID);
    longLivedUrl.searchParams.set("client_secret", META_APP_SECRET);
    longLivedUrl.searchParams.set("fb_exchange_token", tokenData.access_token);

    const longLivedResponse = await fetch(longLivedUrl.toString());
    const longLivedData: TokenResponse = await longLivedResponse.json();

    const finalToken = longLivedData.access_token || tokenData.access_token;
    const expiresIn = longLivedData.expires_in || tokenData.expires_in || 5184000; // Default 60 days

    // Initialize Supabase client
    const supabase = createClient(SUPABASE_URL!, SUPABASE_SERVICE_ROLE_KEY!);

    let platformUserId: string;
    let platformUsername: string | null = null;
    let profilePictureUrl: string | null = null;
    let finalPlatform = platform;

    if (platform === "instagram") {
      // Get Facebook pages with Instagram business accounts
      console.log("Fetching Facebook pages for Instagram...");
      const pagesResponse = await fetch(
        `https://graph.facebook.com/v19.0/me/accounts?fields=id,name,access_token,instagram_business_account{id,username,profile_picture_url}&access_token=${finalToken}`
      );
      const pagesData = await pagesResponse.json();

      if (!pagesData.data || pagesData.data.length === 0) {
        console.error("No Facebook pages found");
        return redirectWithError("No Facebook pages found. Please create a Facebook Page first.");
      }

      // Find page with Instagram business account
      const pageWithInstagram = pagesData.data.find(
        (page: any) => page.instagram_business_account
      );

      if (!pageWithInstagram) {
        console.error("No Instagram business account found");
        return redirectWithError(
          "No Instagram Business account found. Please connect an Instagram Business or Creator account to your Facebook Page."
        );
      }

      platformUserId = pageWithInstagram.instagram_business_account.id;
      platformUsername = pageWithInstagram.instagram_business_account.username || null;
      profilePictureUrl = pageWithInstagram.instagram_business_account.profile_picture_url || null;

      console.log("Instagram account found:", { platformUserId, platformUsername });
    } else if (platform === "facebook") {
      // Get Facebook pages
      console.log("Fetching Facebook pages...");
      const pagesResponse = await fetch(
        `https://graph.facebook.com/v19.0/me/accounts?fields=id,name,access_token,picture&access_token=${finalToken}`
      );
      const pagesData = await pagesResponse.json();

      if (!pagesData.data || pagesData.data.length === 0) {
        console.error("No Facebook pages found");
        return redirectWithError("No Facebook pages found. Please create a Facebook Page first.");
      }

      // Use first page
      const page = pagesData.data[0];
      platformUserId = page.id;
      platformUsername = page.name;
      profilePictureUrl = page.picture?.data?.url || null;

      console.log("Facebook page found:", { platformUserId, platformUsername });
    } else {
      return redirectWithError("Invalid platform specified");
    }

    // Calculate token expiry
    const tokenExpiresAt = new Date(Date.now() + expiresIn * 1000).toISOString();

    // Check if account already exists
    const { data: existingAccount } = await supabase
      .from("social_accounts")
      .select("id")
      .eq("user_id", user_id)
      .eq("platform", finalPlatform)
      .eq("platform_user_id", platformUserId)
      .single();

    if (existingAccount) {
      // Update existing account
      console.log("Updating existing social account...");
      const { error: updateError } = await supabase
        .from("social_accounts")
        .update({
          access_token: finalToken,
          platform_username: platformUsername,
          profile_picture_url: profilePictureUrl,
          token_expires_at: tokenExpiresAt,
          updated_at: new Date().toISOString(),
        })
        .eq("id", existingAccount.id);

      if (updateError) {
        console.error("Failed to update social account:", updateError);
        return redirectWithError("Failed to update account connection");
      }
    } else {
      // Insert new account
      console.log("Creating new social account...");
      const { error: insertError } = await supabase.from("social_accounts").insert({
        user_id,
        platform: finalPlatform,
        platform_user_id: platformUserId,
        platform_username: platformUsername,
        profile_picture_url: profilePictureUrl,
        access_token: finalToken,
        token_expires_at: tokenExpiresAt,
      });

      if (insertError) {
        console.error("Failed to insert social account:", insertError);
        return redirectWithError("Failed to save account connection");
      }
    }

    console.log("Social account saved successfully");

    // Redirect back to app with success
    return new Response(null, {
      status: 302,
      headers: {
        Location: `${getAppUrl()}/dashboard?tab=social&connected=${finalPlatform}`,
      },
    });
  } catch (error) {
    console.error("Meta OAuth callback error:", error);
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
  const encodedMessage = encodeURIComponent(message);
  return new Response(null, {
    status: 302,
    headers: {
      Location: `${getAppUrl()}/dashboard?tab=social&error=${encodedMessage}`,
    },
  });
}
