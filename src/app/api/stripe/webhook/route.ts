import { NextResponse } from "next/server";
import Stripe from "stripe";
import { supabaseAdmin } from "@/lib/supabase/server";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: "2025-12-15.clover",
});

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

export async function POST(request: Request) {
    try {
        const body = await request.text();
        const signature = request.headers.get("stripe-signature")!;

        let event: Stripe.Event;

        try {
            event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
        } catch (err: any) {
            console.error("Webhook signature verification failed:", err.message);
            return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
        }

        // Handle the checkout.session.completed event
        if (event.type === "checkout.session.completed") {
            const session = event.data.object as Stripe.Checkout.Session;
            const userId = session.metadata?.user_id || session.client_reference_id;

            if (!userId) {
                console.error("No user ID found in session");
                return NextResponse.json({ error: "No user ID" }, { status: 400 });
            }

            // Get current freeze credits and increment
            const { data: currentProfile } = await supabaseAdmin
                .from("profiles")
                .select("freeze_credits")
                .eq("id", userId)
                .single();

            const newFreezeCredits = (currentProfile?.freeze_credits || 0) + 1;

            // Add freeze credit to user's profile
            const { error } = await supabaseAdmin
                .from("profiles")
                .update({
                    freeze_credits: newFreezeCredits,
                    updated_at: new Date().toISOString(),
                })
                .eq("id", userId);

            if (error) {
                console.error("Failed to add freeze credit:", error);
                return NextResponse.json({ error: "Database error" }, { status: 500 });
            }

            console.log(`Added freeze credit for user ${userId}`);
        }

        return NextResponse.json({ received: true });
    } catch (error) {
        console.error("Webhook error:", error);
        return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 });
    }
}
