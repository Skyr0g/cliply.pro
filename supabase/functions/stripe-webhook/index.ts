import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@17.7.0?target=deno";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4?target=deno";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, stripe-signature",
};

// Subscription product to credits mapping
const SUBSCRIPTION_CREDITS: Record<string, { credits: number; tier: string; label: string }> = {
  "prod_U2URH2B0Fvg89x": { credits: 100, tier: "basic", label: "Basic Plan" },
  "prod_U2URhVyv1KKiP1": { credits: 300, tier: "pro", label: "Pro Plan" },
  "prod_U2URiJFT4g53ZL": { credits: 800, tier: "unlimited", label: "Unlimited Plan" },
};

// One-time credit package labels
const CREDIT_PACKAGE_LABELS: Record<number, string> = {
  50: "Starter Pack (50 Credits)",
  150: "Popular Pack (150 Credits)",
  500: "Premium Pack (500 Credits)",
};

const logStep = (step: string, details?: Record<string, unknown>) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[STRIPE-WEBHOOK] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Webhook received");

    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2025-08-27.basil",
    });

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    const body = await req.text();
    const signature = req.headers.get("stripe-signature");

    const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
    
    let event: Stripe.Event;
    
    if (webhookSecret && signature) {
      try {
        event = await stripe.webhooks.constructEventAsync(body, signature, webhookSecret);
        logStep("Webhook signature verified");
      } catch (err) {
        logStep("Webhook signature verification failed", { error: String(err) });
        return new Response(JSON.stringify({ error: "Invalid signature" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    } else {
      event = JSON.parse(body);
      logStep("Processing webhook without signature verification");
    }

    logStep("Event type", { type: event.type });

    // Handle one-time payment completion
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      
      // Check if this is a subscription or one-time payment
      if (session.mode === "subscription") {
        logStep("Subscription checkout completed", { subscriptionId: session.subscription });
        // For subscriptions, credits are added on invoice.paid event
      } else if (session.mode === "payment") {
        // One-time credit purchase
        const userId = session.metadata?.user_id;
        const credits = parseInt(session.metadata?.credits || "0", 10);

        logStep("Processing one-time payment", { userId, credits });

        if (userId && credits > 0) {
          await addCreditsToUser(supabaseAdmin, userId, credits);
          
          // Log the transaction
          const description = CREDIT_PACKAGE_LABELS[credits] || `${credits} Credits`;
          await supabaseAdmin.from("credit_transactions").insert({
            user_id: userId,
            amount: credits,
            transaction_type: "one_time_purchase",
            description,
            stripe_session_id: session.id,
          });
          logStep("Credit transaction logged", { userId, credits, type: "one_time_purchase" });
        }
      }
    }

    // Handle subscription invoice paid (for recurring credit additions)
    if (event.type === "invoice.paid") {
      const invoice = event.data.object as Stripe.Invoice;
      
      // Only process subscription invoices
      if (invoice.subscription) {
        const customerId = invoice.customer as string;
        logStep("Invoice paid for subscription", { customerId, subscriptionId: invoice.subscription });

        // Get the subscription to find the product
        const subscription = await stripe.subscriptions.retrieve(invoice.subscription as string);
        const productId = subscription.items.data[0].price.product as string;
        const subInfo = SUBSCRIPTION_CREDITS[productId];

        if (subInfo) {
          // Find user by customer email
          const customer = await stripe.customers.retrieve(customerId) as Stripe.Customer;
          if (customer.email) {
            // Lookup by auth users
            const { data: authUsers } = await supabaseAdmin.auth.admin.listUsers();
            const matchedUser = authUsers.users.find((u: { email?: string }) => u.email === customer.email);

            if (matchedUser) {
              await addCreditsToUser(supabaseAdmin, matchedUser.id, subInfo.credits);
              
              // Log the subscription transaction
              const subscriptionEnd = new Date(subscription.current_period_end * 1000).toISOString();
              await supabaseAdmin.from("credit_transactions").insert({
                user_id: matchedUser.id,
                amount: subInfo.credits,
                transaction_type: invoice.billing_reason === "subscription_create" ? "subscription_initial" : "subscription_renewal",
                description: `${subInfo.label} - ${subInfo.credits} Credits/mo`,
                stripe_subscription_id: subscription.id,
                subscription_tier: subInfo.tier,
                subscription_end: subscriptionEnd,
              });
              
              logStep("Credits added for subscription", { userId: matchedUser.id, credits: subInfo.credits, tier: subInfo.tier });
            }
          }
        }
      }
    }

    // Handle subscription cancelled
    if (event.type === "customer.subscription.deleted") {
      const subscription = event.data.object as Stripe.Subscription;
      logStep("Subscription cancelled", { subscriptionId: subscription.id });
      // Optionally notify user or update status
    }

    return new Response(JSON.stringify({ received: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});

// deno-lint-ignore no-explicit-any
async function addCreditsToUser(supabaseAdmin: any, userId: string, credits: number) {
  // Get current balance
  const { data: creditData, error: fetchError } = await supabaseAdmin
    .from("user_credits")
    .select("balance")
    .eq("user_id", userId)
    .single();

  if (fetchError) {
    logStep("Error fetching credits", { error: fetchError.message });
    throw new Error(`Failed to fetch user credits: ${fetchError.message}`);
  }

  const currentBalance = creditData?.balance || 0;
  const newBalance = currentBalance + credits;

  // Update balance
  const { error: updateError } = await supabaseAdmin
    .from("user_credits")
    .update({ balance: newBalance, updated_at: new Date().toISOString() })
    .eq("user_id", userId);

  if (updateError) {
    logStep("Error updating credits", { error: updateError.message });
    throw new Error(`Failed to update credits: ${updateError.message}`);
  }

  logStep("Credits added successfully", { userId, oldBalance: currentBalance, newBalance });
}
