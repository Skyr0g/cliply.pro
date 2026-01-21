import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "https://esm.sh/resend@2.0.0?target=deno";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface FeedbackRequest {
  name?: string;
  email?: string;
  type: "suggestion" | "idea" | "problem";
  message: string;
}

const typeLabels = {
  suggestion: "Suggestion",
  idea: "Idea",
  problem: "Problem",
};

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Authenticate the user
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(
        JSON.stringify({ error: "Authentication required" }),
        { status: 401, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await supabase.auth.getClaims(token);
    
    if (claimsError || !claimsData?.claims) {
      return new Response(
        JSON.stringify({ error: "Invalid authentication" }),
        { status: 401, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const userId = claimsData.claims.sub;
    const userEmail = claimsData.claims.email as string | undefined;

    const { name, email, type, message }: FeedbackRequest = await req.json();

    // Validation
    if (!message || message.trim().length === 0) {
      return new Response(
        JSON.stringify({ error: "Message is required" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    if (message.length > 1000) {
      return new Response(
        JSON.stringify({ error: "Message cannot exceed 1000 characters" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    if (name && name.length > 100) {
      return new Response(
        JSON.stringify({ error: "Name cannot exceed 100 characters" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    if (email && email.length > 255) {
      return new Response(
        JSON.stringify({ error: "Email cannot exceed 255 characters" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Sanitize inputs - use authenticated user email if not provided
    const sanitizedName = name ? name.trim().substring(0, 100) : "Anonymous";
    const sanitizedEmail = email ? email.trim().substring(0, 255) : (userEmail || "Not provided");
    const sanitizedMessage = message.trim().substring(0, 1000);
    const feedbackType = typeLabels[type] || "Suggestion";

    console.log("Sending feedback email from user:", userId, { name: sanitizedName, type: feedbackType });

    const emailResponse = await resend.emails.send({
      from: "cliply.pro Feedback <onboarding@resend.dev>",
      to: ["radek.rogowsky@gmail.com"],
      subject: `[cliply.pro] New Feedback: ${feedbackType}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="color: #7c3aed; margin-bottom: 24px;">New Feedback from cliply.pro</h1>
          
          <div style="background: #f4f4f5; padding: 16px; border-radius: 8px; margin-bottom: 16px;">
            <p style="margin: 0 0 8px 0;"><strong>Type:</strong> ${feedbackType}</p>
            <p style="margin: 0 0 8px 0;"><strong>From:</strong> ${sanitizedName}</p>
            <p style="margin: 0 0 8px 0;"><strong>Email:</strong> ${sanitizedEmail}</p>
            <p style="margin: 0;"><strong>User ID:</strong> ${userId}</p>
          </div>
          
          <div style="background: #ffffff; border: 1px solid #e4e4e7; padding: 16px; border-radius: 8px;">
            <h3 style="margin: 0 0 12px 0; color: #18181b;">Message:</h3>
            <p style="margin: 0; white-space: pre-wrap; color: #3f3f46;">${sanitizedMessage}</p>
          </div>
          
          <p style="color: #71717a; font-size: 12px; margin-top: 24px;">
            This email was sent automatically from the cliply.pro feedback form
          </p>
        </div>
      `,
    });

    console.log("Email sent successfully:", emailResponse);

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error in send-feedback function:", error);
    return new Response(
      JSON.stringify({ error: "An error occurred processing your request" }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);