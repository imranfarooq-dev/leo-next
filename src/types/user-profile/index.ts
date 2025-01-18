import { SubscriptionInterval } from "@/shared/constants";

export type SubscriptionFeature = {
  label: string;
  currentValue?: string;
  value?: string;
};

export type LifetimeCredit = {
  productName: string;
  price: string;
  priceId: string;
};

export type SubscriptionPlan = {
  label: string;
  feature: {
    lifetimeCredit?: string;
    monthlyCredit?: string;
    storageLimit?: string;
  };
  price?: string;
  priceId?: string;
  interval?: SubscriptionInterval;
};
