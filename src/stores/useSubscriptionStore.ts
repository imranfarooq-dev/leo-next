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
  cancel_at_period_end: boolean;
  scheduled_plan_change: boolean;
  scheduled_price_id: string | null;
  scheduled_effective_date: string | null;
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
    cancel_at_period_end?: boolean,
    scheduled_plan_change?: boolean,
    scheduled_price_id?: string | null,
    scheduled_effective_date?: string | null,
  ) => void;
  setCreditsWarningModal: (showCreditsWarningModal: boolean) => void;
  setStorageWarningModal: (showStorageWarningModal: boolean) => void;
  setPricingModal: (showPricingModal: boolean) => void;
  setInitialPricingModal: (showInitialPricingModal: boolean) => void;
  setNoCreditAlert: (showNoCreditAlert: boolean) => void;
  fetchSubscriptionData: (signal?: AbortSignal) => Promise<boolean>;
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
  cancel_at_period_end: false,
  scheduled_plan_change: false,
  scheduled_price_id: null,
  scheduled_effective_date: null,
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
    cancel_at_period_end = false,
    scheduled_plan_change = false,
    scheduled_price_id = null,
    scheduled_effective_date = null,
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
      cancel_at_period_end,
      scheduled_plan_change,
      scheduled_price_id,
      scheduled_effective_date,
    }),

  setCreditsWarningModal: (showCreditsWarningModal: boolean) =>
    set({ showCreditsWarningModal }),

  setStorageWarningModal: (showStorageWarningModal: boolean) =>
    set({ showStorageWarningModal }),

  setPricingModal: (showPricingModal: boolean) => set({ showPricingModal }),

  setInitialPricingModal: (showInitialPricingModal: boolean) =>
    set({ showInitialPricingModal }),

  setNoCreditAlert: (showNoCreditAlert: boolean) => set({ showNoCreditAlert }),

  fetchSubscriptionData: async (signal?: AbortSignal) => {
    try {
      const data = await fetchCreditAndSubscription(signal);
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
        cancel_at_period_end: data.cancel_at_period_end || false,
        scheduled_plan_change: data.scheduled_plan_change || false,
        scheduled_price_id: data.scheduled_price_id || null,
        scheduled_effective_date: data.scheduled_effective_date || null,
        showInitialPricingModal:
          data.free_plan_status === FreePlanStatus.NeverSubscribed &&
          data.status !== SubscriptionStatus.Active &&
          data.status !== SubscriptionStatus.Trialing,
      });
      return true;
    } catch (error) {
      return false;
    }
  },
}));
