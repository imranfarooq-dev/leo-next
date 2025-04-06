import { toast } from "sonner";
import { AxiosResponse, HttpStatusCode } from "axios";
import { APIS } from "@/shared/routes";
import { handleAxiosError } from "@/shared/utils";
import { StripeCheckoutMode } from "@/shared/constants";
import { PaymentMethod, StripeCheckoutSession } from "@stripe/stripe-js";
import { Credit, Invoice, Subscription } from "@/types/dashboard";
import {
  FreePlanStatus,
  SubscriptionStatus,
} from "@/types/dashboard/subscription";
import axiosInstance from "@/configs/axios";

export const fetchCheckoutSession = async (
  data: { priceId: string; mode: StripeCheckoutMode },
  signal?: AbortSignal,
): Promise<StripeCheckoutSession | undefined> => {
  try {
    toast.loading("Fetching checkout session...");
    const response: AxiosResponse = await axiosInstance.post(
      APIS.subscription.createCheckoutSession,
      data,
      {
        signal,
      },
    );

    if (response.status !== HttpStatusCode.Created) {
      throw new Error(
        response.data?.message || "Failed to fetch checkout session",
      );
    }

    const responseData = response.data;
    toast.success("Fetched checkout session");

    return responseData.sessionToken;
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const fetchPricing = async (signal?: AbortSignal) => {
  try {
    const response: AxiosResponse = await axiosInstance.get(
      APIS.subscription.fetchPriceList,
      {
        signal,
      },
    );

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(response.data?.message || "Failed to fetch pricing");
    }

    return response.data.pricingAndPlans;
  } catch (error: unknown) {
    handleAxiosError(error);
  }
};

export const fetchCreditAndSubscription = async (
  signal?: AbortSignal,
): Promise<
  | {
      image_limits: number;
      lifetime_credits: number;
      monthly_credits: number;
      free_plan_status: FreePlanStatus;
      numberOfImages: number;
      status: SubscriptionStatus;
      stripe_price_id: string;
      current_period_end: string;
      price: string;
      cancel_at_period_end?: boolean;
      scheduled_plan_change?: boolean;
      scheduled_price_id?: string | null;
      scheduled_effective_date?: string | null;
    }
  | undefined
> => {
  try {
    const response: AxiosResponse = await axiosInstance.get(
      APIS.subscription.fetchCreditAndSubscriptionStatus,
      {
        signal,
      },
    );

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(
        response.data?.message ||
          "Failed to fetch subscription status and credits",
      );
    }

    return response.data.statusAndCredits;
  } catch (error: unknown) {
    handleAxiosError(error);
  }
};

export const fetchPaymentMethods = async (
  signal?: AbortSignal,
): Promise<PaymentMethod[] | undefined> => {
  try {
    toast.loading("Fetching payment methods...");
    const response: AxiosResponse = await axiosInstance.get(
      APIS.subscription.fetchPaymentMethod,
      {
        signal,
      },
    );

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(
        response.data?.message || "Failed to fetch payment methods",
      );
    }

    const responseData = response.data;
    toast.success("Fetched payment methods");

    return responseData.paymentMethods;
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const fetchInvoices = async (
  signal?: AbortSignal,
): Promise<Invoice[] | undefined> => {
  try {
    toast.loading("Fetching invoices...");
    const response: AxiosResponse = await axiosInstance.get(
      APIS.subscription.fetchInvoiceList,
      {
        signal,
      },
    );

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(response.data?.message || "Failed to fetch Invoices");
    }

    const responseData = response.data;
    toast.success("Fetched invoices");

    return responseData.invoices;
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const cancelSubscription = async (
  signal?: AbortSignal,
): Promise<StripeCheckoutSession | undefined> => {
  try {
    toast.loading("Cancelling subscription...");
    const response: AxiosResponse = await axiosInstance.post(
      APIS.subscription.cancelSubscription,
      undefined,
      {
        signal,
      },
    );

    if (response.status !== HttpStatusCode.Created) {
      throw new Error(
        response.data?.message || "Failed to cancel subscription",
      );
    }

    const responseData = response.data;
    toast.success("Cancelled subscription");

    return responseData.sessionToken;
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const changeSubscriptionPlan = async (
  data: { priceId: string },
  signal?: AbortSignal,
) => {
  try {
    toast.loading("Updating subscription...");
    const response: AxiosResponse = await axiosInstance.post(
      APIS.subscription.changeSubscriptionPlan,
      data,
      {
        signal,
      },
    );

    if (response.status !== HttpStatusCode.Created) {
      throw new Error(
        response.data?.message || "Failed to update subscription",
      );
    }

    const responseData = response.data;
    toast.success("Updated subscription");

    return responseData.changePlan;
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const selectFreeSubscriptionPlan = async (signal?: AbortSignal) => {
  try {
    toast.loading("Updating subscription...");
    const response: AxiosResponse = await axiosInstance.post(
      APIS.subscription.selectFreePlan,
      undefined,
      {
        signal,
      },
    );

    if (response.status !== HttpStatusCode.Created) {
      throw new Error(
        response.data?.message || "Failed to update subscription",
      );
    }
    toast.success("Updated subscription");
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const resumeSubscription = async (signal?: AbortSignal) => {
  try {
    toast.loading("Resuming subscription...");
    const response: AxiosResponse = await axiosInstance.post(
      APIS.subscription.resumeSubscription,
      undefined,
      {
        signal,
      },
    );

    if (response.status !== HttpStatusCode.Created) {
      throw new Error(
        response.data?.message || "Failed to resume subscription",
      );
    }

    toast.success("Subscription resumed");
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};
