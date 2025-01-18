import { SubscriptionPlan } from "@/types/user-profile";

export const FreePlan: SubscriptionPlan = {
  label: "Free Plan",
  price: "0",
  feature: {
    lifetimeCredit: "10",
    storageLimit: "100",
  },
};

export const CustomPlan: SubscriptionPlan = {
  label: "Custom",
  feature: {
    lifetimeCredit: "Custom",
    storageLimit: "Custom",
  },
};
