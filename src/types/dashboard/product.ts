export type StripePrice = {
  id: string;
  object: "price";
  active: boolean;
  billing_scheme: "per_unit";
  created: number;
  currency: string;
  custom_unit_amount: null;
  livemode: boolean;
  lookup_key: null;
  metadata: Record<string, string>;
  nickname: null;
  product: string;
  recurring: {
    aggregate_usage: null;
    interval: "month";
    interval_count: number;
    meter: null;
    trial_period_days: null;
    usage_type: "licensed";
  } | null;
  tax_behavior: "exclusive" | "unspecified";
  tiers_mode: null;
  transform_quantity: null;
  type: "one_time" | "recurring";
  unit_amount: number;
  unit_amount_decimal: string;
};

export type StripeProduct = {
  id: string;
  object: "product";
  active: boolean;
  attributes: string[];
  created: number;
  default_price: StripePrice | null;
  description: string | null;
  images: string[];
  livemode: boolean;
  marketing_features: string[];
  metadata: {
    lifetime_credit?: string;
    monthly_credit?: string;
    storage_limit?: string;
  };
  name: string;
  package_dimensions: null;
  shippable: null;
  statement_descriptor: null;
  tax_code: string | null;
  type: "service";
  unit_label: null;
  updated: number;
  url: null;
};
