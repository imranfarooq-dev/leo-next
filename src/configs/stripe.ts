import { loadStripe, Stripe } from "@stripe/stripe-js";

const stripePublishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;

if (!stripePublishableKey) {
  throw new Error("Stripe publishable key is not set");
}

export const stripeClient: Promise<Stripe | null> =
  loadStripe(stripePublishableKey);
