import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";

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
  suggestion: "Uwaga",
  idea: "Pomysł",
  problem: "Problem",
};

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { name, email, type, message }: FeedbackRequest = await req.json();

    // Validation
    if (!message || message.trim().length === 0) {
      return new Response(
        JSON.stringify({ error: "Wiadomość jest wymagana" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    if (message.length > 1000) {
      return new Response(
        JSON.stringify({ error: "Wiadomość nie może przekraczać 1000 znaków" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    if (name && name.length > 100) {
      return new Response(
        JSON.stringify({ error: "Imię nie może przekraczać 100 znaków" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    if (email && email.length > 255) {
      return new Response(
        JSON.stringify({ error: "Email nie może przekraczać 255 znaków" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Sanitize inputs
    const sanitizedName = name ? name.trim().substring(0, 100) : "Anonimowy";
    const sanitizedEmail = email ? email.trim().substring(0, 255) : "Nie podano";
    const sanitizedMessage = message.trim().substring(0, 1000);
    const feedbackType = typeLabels[type] || "Uwaga";

    console.log("Sending feedback email:", { name: sanitizedName, type: feedbackType });

    const emailResponse = await resend.emails.send({
      from: "Reely.ai Feedback <onboarding@resend.dev>",
      to: ["radek.rogowsky@gmail.com"],
      subject: `[Reely.ai] Nowy feedback: ${feedbackType}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="color: #7c3aed; margin-bottom: 24px;">Nowy Feedback z Reely.ai</h1>
          
          <div style="background: #f4f4f5; padding: 16px; border-radius: 8px; margin-bottom: 16px;">
            <p style="margin: 0 0 8px 0;"><strong>Typ:</strong> ${feedbackType}</p>
            <p style="margin: 0 0 8px 0;"><strong>Od:</strong> ${sanitizedName}</p>
            <p style="margin: 0;"><strong>Email:</strong> ${sanitizedEmail}</p>
          </div>
          
          <div style="background: #ffffff; border: 1px solid #e4e4e7; padding: 16px; border-radius: 8px;">
            <h3 style="margin: 0 0 12px 0; color: #18181b;">Wiadomość:</h3>
            <p style="margin: 0; white-space: pre-wrap; color: #3f3f46;">${sanitizedMessage}</p>
          </div>
          
          <p style="color: #71717a; font-size: 12px; margin-top: 24px;">
            Ten email został wysłany automatycznie z formularza feedback na stronie Reely.ai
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
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);
