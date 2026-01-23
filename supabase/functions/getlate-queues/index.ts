import { createClient } from "https://esm.sh/@supabase/supabase-js@2?target=deno";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface TimeSlot {
  dayOfWeek: number; // 0-6 (Sunday-Saturday)
  hour: number; // 0-23
  minute: number; // 0-59
}

interface QueueRequest {
  action: "create" | "update" | "delete" | "list" | "next-slot";
  queueId?: string;
  name?: string;
  description?: string;
  timeSlots?: TimeSlot[];
  timezone?: string;
  isActive?: boolean;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY");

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
    const body: QueueRequest = await req.json();
    const { action } = body;

    switch (action) {
      case "list": {
        const { data, error } = await supabase
          .from("publishing_queues")
          .select("*")
          .eq("user_id", userId)
          .order("created_at", { ascending: false });

        if (error) throw error;

        return new Response(
          JSON.stringify({ queues: data }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "create": {
        if (!body.name) {
          return new Response(
            JSON.stringify({ error: "Queue name is required" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        const { data, error } = await supabase
          .from("publishing_queues")
          .insert({
            user_id: userId,
            name: body.name,
            description: body.description,
            time_slots: body.timeSlots || [],
            timezone: body.timezone || "UTC",
            is_active: body.isActive !== false,
          })
          .select()
          .single();

        if (error) throw error;

        return new Response(
          JSON.stringify({ queue: data }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "update": {
        if (!body.queueId) {
          return new Response(
            JSON.stringify({ error: "queueId is required" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        const updates: Record<string, unknown> = {};
        if (body.name !== undefined) updates.name = body.name;
        if (body.description !== undefined) updates.description = body.description;
        if (body.timeSlots !== undefined) updates.time_slots = body.timeSlots;
        if (body.timezone !== undefined) updates.timezone = body.timezone;
        if (body.isActive !== undefined) updates.is_active = body.isActive;

        const { data, error } = await supabase
          .from("publishing_queues")
          .update(updates)
          .eq("id", body.queueId)
          .eq("user_id", userId)
          .select()
          .single();

        if (error) throw error;

        return new Response(
          JSON.stringify({ queue: data }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "delete": {
        if (!body.queueId) {
          return new Response(
            JSON.stringify({ error: "queueId is required" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        const { error } = await supabase
          .from("publishing_queues")
          .delete()
          .eq("id", body.queueId)
          .eq("user_id", userId);

        if (error) throw error;

        return new Response(
          JSON.stringify({ success: true }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "next-slot": {
        if (!body.queueId) {
          return new Response(
            JSON.stringify({ error: "queueId is required" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        // Get queue
        const { data: queue, error } = await supabase
          .from("publishing_queues")
          .select("*")
          .eq("id", body.queueId)
          .eq("user_id", userId)
          .single();

        if (error || !queue) {
          return new Response(
            JSON.stringify({ error: "Queue not found" }),
            { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        const timeSlots = queue.time_slots as TimeSlot[];
        if (!timeSlots || timeSlots.length === 0) {
          return new Response(
            JSON.stringify({ error: "Queue has no time slots configured" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        // Calculate next available slot
        const now = new Date();
        const nextSlot = findNextSlot(timeSlots, now, queue.timezone);

        return new Response(
          JSON.stringify({ nextSlot: nextSlot.toISOString() }),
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
    console.error("Queue error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

function findNextSlot(slots: TimeSlot[], fromDate: Date, _timezone: string): Date {
  const sortedSlots = [...slots].sort((a, b) => {
    if (a.dayOfWeek !== b.dayOfWeek) return a.dayOfWeek - b.dayOfWeek;
    if (a.hour !== b.hour) return a.hour - b.hour;
    return a.minute - b.minute;
  });

  const currentDay = fromDate.getDay();
  const currentHour = fromDate.getHours();
  const currentMinute = fromDate.getMinutes();

  // Look for next slot starting from now
  for (let daysAhead = 0; daysAhead < 8; daysAhead++) {
    const targetDay = (currentDay + daysAhead) % 7;

    for (const slot of sortedSlots) {
      if (slot.dayOfWeek === targetDay) {
        // Check if this slot is in the future
        if (daysAhead === 0) {
          if (slot.hour < currentHour) continue;
          if (slot.hour === currentHour && slot.minute <= currentMinute) continue;
        }

        // Found next slot
        const nextDate = new Date(fromDate);
        nextDate.setDate(nextDate.getDate() + daysAhead);
        nextDate.setHours(slot.hour, slot.minute, 0, 0);
        return nextDate;
      }
    }
  }

  // Fallback: return first slot next week
  const firstSlot = sortedSlots[0];
  const daysUntilSlot = (firstSlot.dayOfWeek - currentDay + 7) % 7 || 7;
  const nextDate = new Date(fromDate);
  nextDate.setDate(nextDate.getDate() + daysUntilSlot);
  nextDate.setHours(firstSlot.hour, firstSlot.minute, 0, 0);
  return nextDate;
}
