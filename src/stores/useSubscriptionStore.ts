import { create } from "zustand";
import {
  FreePlanStatus,
  SubscriptionStatus,
} from "@/types/dashboard/subscription";
import { fetchCreditAndSubscription } from "@/services/subscription-service";

interface SubscriptionState {
  image_limits: number;
  lifetime_credits: number;
  monthly_credits: number;
  free_plan_status: FreePlanStatus;
  numberOfImages: number;
  status: SubscriptionStatus | null;
  stripe_price_id: string | null;
  current_period_end: string | null;
  price: string | null;
  showCreditsWarningModal: boolean;
  showStorageWarningModal: boolean;
  showPricingModal: boolean;
  showInitialPricingModal: boolean;
  showNoCreditAlert: boolean;
  setSubscription: (
    image_limits: number,
    lifetime_credits: number,
    monthly_credits: number,
    free_plan_status: FreePlanStatus,
    numberOfImages: number,
    status: SubscriptionStatus,
    stripe_price_id: string | null,
    current_period_end: string | null,
    price: string | null,
  ) => void;
  setCreditsWarningModal: (showCreditsWarningModal: boolean) => void;
  setStorageWarningModal: (showStorageWarningModal: boolean) => void;
  setPricingModal: (showPricingModal: boolean) => void;
  setInitialPricingModal: (showInitialPricingModal: boolean) => void;
  setNoCreditAlert: (showNoCreditAlert: boolean) => void;
  fetchSubscriptionData: (
    token: string,
    signal?: AbortSignal,
  ) => Promise<boolean>;
}

export const useSubscriptionStore = create<SubscriptionState>((set) => ({
  image_limits: 0,
  lifetime_credits: 0,
  monthly_credits: 0,
  free_plan_status: FreePlanStatus.NeverSubscribed,
  numberOfImages: 0,
  status: null,
  stripe_price_id: null,
  current_period_end: null,
  price: null,
  showCreditsWarningModal: false,
  showStorageWarningModal: false,
  showPricingModal: false,
  showInitialPricingModal: false,
  showNoCreditAlert: false,

  setSubscription: (
    image_limits: number,
    lifetime_credits: number,
    monthly_credits: number,
    free_plan_status: FreePlanStatus,
    numberOfImages: number,
    status: SubscriptionStatus,
    stripe_price_id: string | null,
    current_period_end: string | null,
    price: string | null,
  ) =>
    set({
      image_limits,
      lifetime_credits,
      monthly_credits,
      free_plan_status,
      numberOfImages,
      status,
      stripe_price_id,
      current_period_end,
      price,
    }),

  setCreditsWarningModal: (showCreditsWarningModal: boolean) =>
    set({ showCreditsWarningModal }),

  setStorageWarningModal: (showStorageWarningModal: boolean) =>
    set({ showStorageWarningModal }),

  setPricingModal: (showPricingModal: boolean) => set({ showPricingModal }),

  setInitialPricingModal: (showInitialPricingModal: boolean) =>
    set({ showInitialPricingModal }),

  setNoCreditAlert: (showNoCreditAlert: boolean) => set({ showNoCreditAlert }),

  fetchSubscriptionData: async (token: string, signal?: AbortSignal) => {
    try {
      const data = await fetchCreditAndSubscription(token, signal);
      if (!data) return false;

      set({
        image_limits: data.image_limits,
        lifetime_credits: data.lifetime_credits,
        monthly_credits: data.monthly_credits,
        free_plan_status: data.free_plan_status,
        numberOfImages: data.numberOfImages,
        status: data.status,
        stripe_price_id: data.stripe_price_id,
        current_period_end: data.current_period_end,
        price: data.price,
        showInitialPricingModal:
          data.free_plan_status === FreePlanStatus.NeverSubscribed,
      });
      return true;
    } catch (error) {
      return false;
    }
  },
}));
