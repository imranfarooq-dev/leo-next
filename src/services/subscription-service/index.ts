import { toast } from "sonner";
import axios, { AxiosResponse, HttpStatusCode } from "axios";
import { APIS } from "@/shared/routes";
import { handleAxiosError } from "@/shared/utils";
import { StripeCheckoutMode } from "@/shared/constants";
import { PaymentMethod, StripeCheckoutSession } from "@stripe/stripe-js";
import { Credit, Invoice, Subscription } from "@/types/dashboard";
import {
  FreePlanStatus,
  SubscriptionStatus,
} from "@/types/dashboard/subscription";

export const fetchCheckoutSession = async (
  data: { priceId: string; mode: StripeCheckoutMode },
  token: string,
  signal?: AbortSignal,
): Promise<StripeCheckoutSession | undefined> => {
  try {
    toast.loading("Fetching checkout session...");
    const response: AxiosResponse = await axios.post(
      APIS.subscription.createCheckoutSession,
      data,
      {
        headers: { Authorization: `Bearer ${token}` },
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
    const response: AxiosResponse = await axios.get(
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
  token: string,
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
    }
  | undefined
> => {
  try {
    const response: AxiosResponse = await axios.get(
      APIS.subscription.fetchCreditAndSubscriptionStatus,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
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
  token: string,
  signal?: AbortSignal,
): Promise<PaymentMethod[] | undefined> => {
  try {
    toast.loading("Fetching payment methods...");
    const response: AxiosResponse = await axios.get(
      APIS.subscription.fetchPaymentMethod,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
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
  token: string,
  signal?: AbortSignal,
): Promise<Invoice[] | undefined> => {
  try {
    toast.loading("Fetching invoices...");
    const response: AxiosResponse = await axios.get(
      APIS.subscription.fetchInvoiceList,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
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
  token: string,
  signal?: AbortSignal,
): Promise<StripeCheckoutSession | undefined> => {
  try {
    toast.loading("Cancelling subscription...");
    const response: AxiosResponse = await axios.post(
      APIS.subscription.cancelSubscription,
      undefined,
      {
        headers: { Authorization: `Bearer ${token}` },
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
  token: string,
  signal?: AbortSignal,
) => {
  try {
    toast.loading("Updating subscription...");
    const response: AxiosResponse = await axios.post(
      APIS.subscription.changeSubscriptionPlan,
      data,
      {
        headers: { Authorization: `Bearer ${token}` },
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

export const selectFreeSubscriptionPlan = async (
  token: string,
  signal?: AbortSignal,
) => {
  try {
    toast.loading("Updating subscription...");
    const response: AxiosResponse = await axios.post(
      APIS.subscription.selectFreePlan,
      undefined,
      {
        headers: { Authorization: `Bearer ${token}` },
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
