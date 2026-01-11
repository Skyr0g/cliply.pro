import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4?target=deno";
import { encode as base64Encode } from "https://deno.land/std@0.190.0/encoding/base64.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Blocked hostnames for SSRF protection
const BLOCKED_HOSTS = [
  "localhost",
  "127.0.0.1",
  "0.0.0.0",
  "::1",
  "[::1]",
  "metadata.google.internal",
  "169.254.169.254", // AWS/Azure/GCP metadata endpoint
  "metadata",
  "kubernetes.default",
  "kubernetes.default.svc",
];

// Check if an IP address is in a private/internal range
function isPrivateIP(ip: string): boolean {
  // Remove brackets from IPv6
  const cleanIP = ip.replace(/^\[|\]$/g, "");
  
  // IPv4 patterns
  const ipv4Patterns = [
    /^127\./,                    // 127.0.0.0/8 (loopback)
    /^10\./,                     // 10.0.0.0/8 (private)
    /^172\.(1[6-9]|2[0-9]|3[0-1])\./, // 172.16.0.0/12 (private)
    /^192\.168\./,               // 192.168.0.0/16 (private)
    /^169\.254\./,               // 169.254.0.0/16 (link-local/metadata)
    /^0\./,                      // 0.0.0.0/8
    /^100\.(6[4-9]|[7-9][0-9]|1[0-2][0-7])\./, // 100.64.0.0/10 (CGN)
  ];

  for (const pattern of ipv4Patterns) {
    if (pattern.test(cleanIP)) {
      return true;
    }
  }

  // IPv6 patterns
  const ipv6Private = [
    /^::1$/,                     // Loopback
    /^fc/i,                      // fc00::/7 (unique local)
    /^fd/i,                      // fd00::/8 (unique local)
    /^fe80/i,                    // fe80::/10 (link-local)
    /^::ffff:(127\.|10\.|172\.(1[6-9]|2[0-9]|3[0-1])\.|192\.168\.|169\.254\.)/i, // IPv4-mapped
  ];

  for (const pattern of ipv6Private) {
    if (pattern.test(cleanIP)) {
      return true;
    }
  }

  return false;
}

// Check if hostname or IP should be blocked
function isBlockedHost(hostname: string): boolean {
  const lowerHostname = hostname.toLowerCase();
  
  // Check against explicit blocklist
  if (BLOCKED_HOSTS.includes(lowerHostname)) {
    return true;
  }
  
  // Check if it's a private IP address
  if (isPrivateIP(lowerHostname)) {
    return true;
  }
  
  // Block hostnames ending with internal suffixes
  const blockedSuffixes = [
    ".internal",
    ".local",
    ".localhost",
    ".svc.cluster.local",
  ];
  
  for (const suffix of blockedSuffixes) {
    if (lowerHostname.endsWith(suffix)) {
      return true;
    }
  }
  
  return false;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY");
    if (!supabaseUrl || !supabaseAnonKey) {
      throw new Error("Backend is not configured");
    }

    const authHeader = req.headers.get("Authorization") ?? "";

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: {
        headers: {
          Authorization: authHeader,
        },
      },
    });

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json().catch(() => ({}));
    const url = typeof body.url === "string" ? body.url : "";

    if (!url || url.trim().length === 0) {
      return new Response(JSON.stringify({ error: "url is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (url.length > 2048) {
      return new Response(JSON.stringify({ error: "url is too long" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let parsed: URL;
    try {
      parsed = new URL(url);
    } catch {
      return new Response(JSON.stringify({ error: "Invalid url" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return new Response(JSON.stringify({ error: "Invalid url protocol" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // SSRF Protection: Block access to internal/private resources
    if (isBlockedHost(parsed.hostname)) {
      console.warn(`[fetch-image] SSRF blocked: User ${user.id} attempted to access ${parsed.hostname}`);
      return new Response(
        JSON.stringify({ error: "Access to internal resources is not allowed" }),
        {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Log the request for security monitoring
    console.log(`[fetch-image] User ${user.id} fetching: ${parsed.hostname}${parsed.pathname}`);

    const res = await fetch(url, { redirect: "follow" });

    if (!res.ok) {
      return new Response(
        JSON.stringify({ error: `Failed to fetch image (${res.status})` }),
        {
          status: 502,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const contentType = res.headers.get("content-type") ?? "";
    if (!contentType.startsWith("image/")) {
      return new Response(JSON.stringify({ error: "URL is not an image" }), {
        status: 415,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const contentLength = Number(res.headers.get("content-length") ?? 0);
    const maxBytes = 10 * 1024 * 1024; // 10MB
    if (contentLength && contentLength > maxBytes) {
      return new Response(JSON.stringify({ error: "Image is too large" }), {
        status: 413,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const bytes = new Uint8Array(await res.arrayBuffer());
    if (bytes.byteLength > maxBytes) {
      return new Response(JSON.stringify({ error: "Image is too large" }), {
        status: 413,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const base64 = base64Encode(bytes.buffer);
    const dataUrl = `data:${contentType};base64,${base64}`;

    return new Response(JSON.stringify({ dataUrl, contentType }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    console.error("fetch-image error:", error);
    const message = error instanceof Error ? error.message : "Internal server error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
