import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4?target=deno";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Require service role key for admin operations
    const authHeader = req.headers.get("Authorization");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    
    if (!authHeader || !serviceRoleKey) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const providedKey = authHeader.replace("Bearer ", "");
    
    // Only allow service role key
    if (providedKey !== serviceRoleKey) {
      console.error("Unauthorized admin access attempt");
      return new Response(
        JSON.stringify({ error: "Unauthorized - admin access required" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    console.log("[AdminCleanup] Starting cleanup of expired reservations...");

    // Call the cleanup function
    const { data, error } = await adminClient.rpc('cleanup_expired_reservations');

    if (error) {
      console.error("[AdminCleanup] Error:", error);
      return new Response(
        JSON.stringify({ error: "Cleanup failed", details: error.message }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const cleanedCount = data as number;
    console.log(`[AdminCleanup] Cleaned up ${cleanedCount} expired reservations`);

    // Get current stats
    const { data: stats, error: statsError } = await adminClient
      .from('credit_reservations')
      .select('status', { count: 'exact', head: false });

    const pendingCount = stats?.filter(r => r.status === 'pending').length || 0;
    const completedCount = stats?.filter(r => r.status === 'completed').length || 0;
    const failedCount = stats?.filter(r => r.status === 'failed').length || 0;

    return new Response(
      JSON.stringify({ 
        success: true,
        cleaned_count: cleanedCount,
        message: `Cleaned up ${cleanedCount} expired reservations`,
        stats: {
          pending: pendingCount,
          completed: completedCount,
          failed: failedCount,
          total: stats?.length || 0
        }
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: unknown) {
    console.error('Error in admin-cleanup-reservations:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
