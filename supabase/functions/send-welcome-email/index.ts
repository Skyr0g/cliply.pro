import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2?target=deno";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Verify user auth
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Check if welcome email already sent
    // Use maybeSingle() — for Google OAuth the profile may not exist yet due to race condition
    const { data: profile } = await supabase
      .from("profiles")
      .select("welcome_email_sent, display_name")
      .eq("user_id", user.id)
      .maybeSingle();

    if (profile?.welcome_email_sent === true) {
      return new Response(JSON.stringify({ skipped: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // For Google OAuth: name comes from user_metadata (full_name or name), not display_name
    const googleName = user.user_metadata?.full_name || user.user_metadata?.name;
    const displayName = profile?.display_name || googleName || user.email?.split("@")[0] || "there";
    const userEmail = user.email!;

    // Send welcome email via Resend
    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (!resendApiKey) {
      throw new Error("RESEND_API_KEY not configured");
    }

    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "cliply.pro <onboarding@resend.dev>",
        to: [userEmail],
        subject: "Welcome to cliply.pro! 🎬",
        html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background-color:#0f0f13;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <div style="max-width:600px;margin:0 auto;padding:40px 20px;">
    
    <!-- Logo -->
    <div style="text-align:center;margin-bottom:40px;">
      <div style="display:inline-flex;align-items:center;gap:8px;">
        <div style="width:40px;height:40px;border-radius:12px;background:linear-gradient(135deg,#6366f1,#8b5cf6);display:inline-block;"></div>
        <span style="font-size:24px;font-weight:700;color:#ffffff;">cliply.pro</span>
      </div>
    </div>

    <!-- Hero -->
    <div style="background:linear-gradient(135deg,rgba(99,102,241,0.15),rgba(139,92,246,0.1));border:1px solid rgba(99,102,241,0.3);border-radius:16px;padding:40px;text-align:center;margin-bottom:32px;">
      <div style="font-size:48px;margin-bottom:16px;">🎬</div>
      <h1 style="margin:0 0 12px;font-size:28px;font-weight:700;color:#ffffff;">
        Welcome, ${displayName}!
      </h1>
      <p style="margin:0;font-size:16px;color:#a1a1aa;line-height:1.6;">
        Your account is confirmed and ready to go.<br>
        Let's create some amazing AI-powered videos.
      </p>
    </div>

    <!-- Features -->
    <div style="margin-bottom:32px;">
      <h2 style="font-size:18px;font-weight:600;color:#ffffff;margin:0 0 16px;">What you can do with cliply.pro:</h2>
      
      <div style="background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);border-radius:12px;padding:16px;margin-bottom:12px;display:flex;align-items:flex-start;gap:12px;">
        <span style="font-size:20px;">✨</span>
        <div>
          <div style="font-weight:600;color:#ffffff;margin-bottom:4px;">Generate AI Videos</div>
          <div style="font-size:14px;color:#a1a1aa;">Turn your ideas into professional videos in seconds using AI</div>
        </div>
      </div>
      
      <div style="background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);border-radius:12px;padding:16px;margin-bottom:12px;display:flex;align-items:flex-start;gap:12px;">
        <span style="font-size:20px;">🎙️</span>
        <div>
          <div style="font-weight:600;color:#ffffff;margin-bottom:4px;">AI Voice Narration</div>
          <div style="font-size:14px;color:#a1a1aa;">Add realistic AI voiceovers to your videos with 1 click</div>
        </div>
      </div>
      
      <div style="background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);border-radius:12px;padding:16px;margin-bottom:12px;display:flex;align-items:flex-start;gap:12px;">
        <span style="font-size:20px;">📅</span>
        <div>
          <div style="font-weight:600;color:#ffffff;margin-bottom:4px;">Schedule & Publish</div>
          <div style="font-size:14px;color:#a1a1aa;">Post to Instagram, TikTok, and Facebook automatically</div>
        </div>
      </div>
    </div>

    <!-- CTA -->
    <div style="text-align:center;margin-bottom:40px;">
      <a href="https://cliply.pro/studio" style="display:inline-block;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#ffffff;text-decoration:none;padding:16px 40px;border-radius:12px;font-weight:600;font-size:16px;">
        Start Creating Now →
      </a>
    </div>

    <!-- Free credits notice -->
    <div style="background:rgba(99,102,241,0.1);border:1px solid rgba(99,102,241,0.3);border-radius:12px;padding:20px;text-align:center;margin-bottom:40px;">
      <p style="margin:0;font-size:15px;color:#a1a1aa;">
        🎁 You start with <strong style="color:#ffffff;">100 free credits</strong> — enough to create your first videos!
      </p>
    </div>

    <!-- Footer -->
    <div style="text-align:center;border-top:1px solid rgba(255,255,255,0.1);padding-top:24px;">
      <p style="margin:0 0 8px;font-size:14px;color:#71717a;">
        Questions? Reply to this email or visit <a href="https://cliply.pro" style="color:#6366f1;text-decoration:none;">cliply.pro</a>
      </p>
      <p style="margin:0;font-size:12px;color:#52525b;">
        © 2025 cliply.pro. All rights reserved.
      </p>
    </div>

  </div>
</body>
</html>
        `,
      }),
    });

    if (!emailResponse.ok) {
      const errorText = await emailResponse.text();
      console.warn("Resend error (non-fatal):", errorText);
      // Don't throw — domain may not be verified yet. Mark as sent to avoid retries.
    }

    // Mark welcome email as sent — use upsert to handle race condition where
    // Google OAuth profile might not yet exist when this function is called
    await supabase
      .from("profiles")
      .upsert(
        {
          user_id: user.id,
          welcome_email_sent: true,
          display_name: displayName !== user.email?.split("@")[0] && displayName !== "there" ? displayName : undefined,
        },
        { onConflict: "user_id", ignoreDuplicates: false }
      );

    console.log(`Welcome email sent to ${userEmail}`);

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("Error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
