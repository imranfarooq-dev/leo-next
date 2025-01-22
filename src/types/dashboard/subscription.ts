export enum SubscriptionStatus {
  Incomplete = "incomplete",
  IncompleteExpired = "incomplete_expired",
  Trialing = "trialing",
  Active = "active",
  PastDue = "past_due",
  Canceled = "canceled",
  Unpaid = "unpaid",
  Paused = "paused",
}

export enum FreePlanStatus {
  NeverSubscribed = "never_subscribed",
  PreviouslySubscribed = "previously_subscribed",
  Subscribed = "subscribed",
}

export type Subscription = {
  id: string;
  user_id: string;
  stripe_customer_id: string;
  status: SubscriptionStatus | null;
  price: string | null;
  stripe_price_id: string | null;
  stripe_subscription_id: string | null;
  current_period_start: string | null;
  current_period_end: string | null;
  free_plan_status: FreePlanStatus;
  created_at: string;
  updated_at: string;
};

export enum InvoiceStatus {
  Draft = "draft", // Invoice is a draft
  Open = "open", // Invoice is open and awaiting payment
  Paid = "paid", // Invoice has been paid
  Void = "void", // Invoice has been voided
  Uncollectible = "uncollectible", // Invoice has been marked as uncollectible
  Deleted = "deleted", // Invoice has been deleted
}

export type Invoice = {
  id: string;
  status: InvoiceStatus;
  createdAt: number;
  dueDate: number | null;
  amount: number;
  pdfUrl: string | null;
};
