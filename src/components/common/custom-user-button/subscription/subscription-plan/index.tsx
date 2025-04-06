import {
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  useMemo,
  useState,
} from "react";
import classNames from "classnames";
import { SubscriptionPlanCard } from "@/components/common/custom-user-button/subscription/subscription-plan/SubscriptionPlanCard";
import { SubscriptionPlan } from "@/types/user-profile";
import {
  fetchCheckoutSession,
  changeSubscriptionPlan,
  resumeSubscription,
  cancelSubscription,
} from "@/services/subscription-service";
import { CustomPlan, FreePlan } from "@/data/user-profile";
import { stripeClient } from "@/configs/stripe";
import { StripeCheckoutSession } from "@stripe/stripe-js";
import { StripeCheckoutMode } from "@/shared/constants";
import { StripeProduct, SubscriptionStatus } from "@/types/dashboard";
import { useSubscriptionStore } from "@/stores/useSubscriptionStore";
import { FreePlanStatus } from "@/types/dashboard/subscription";
import {
  SubscriptionConfirmationModal,
  SubscriptionActionType,
} from "@/components/common/modal/subscription-confirmation-modal";

type Props = { plans: StripeProduct[]; showHeader?: boolean };

// Format date as "3 May 2025"
const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

export const SubscriptionPlanSection: FunctionComponent<
  PropsWithChildren<Props>
> = ({ plans, showHeader = true }) => {
  const {
    status,
    free_plan_status,
    stripe_price_id,
    price: subscriptionPrice,
    current_period_end,
    fetchSubscriptionData,
    cancel_at_period_end,
    scheduled_plan_change,
    scheduled_price_id,
    scheduled_effective_date,
  } = useSubscriptionStore();

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<{
    priceId: string;
    name: string;
    isUpgrade: boolean;
  } | null>(null);

  const [showResumeModal, setShowResumeModal] = useState(false);

  const handleFreePlan = useCallback(async () => {
    if (cancel_at_period_end) {
      return;
    }

    setSelectedPlan({
      priceId: "free",
      name: "Free",
      isUpgrade: false,
    });
    setShowConfirmModal(true);
  }, [cancel_at_period_end]);

  const handleConfirmFreePlan = useCallback(async () => {
    await cancelSubscription();
    await fetchSubscriptionData();
    setShowConfirmModal(false);
  }, [fetchSubscriptionData]);

  const handleChangePlan = useCallback(
    async (priceId: string) => {
      const updatedPlan = await changeSubscriptionPlan({
        priceId: priceId,
      });
      if (!updatedPlan) return;
      await fetchSubscriptionData();
    },
    [fetchSubscriptionData],
  );

  const handleSubscribe = useCallback(async (priceId: string) => {
    const stripe = await stripeClient;

    if (!stripe) return;

    const session: StripeCheckoutSession | undefined =
      await fetchCheckoutSession({
        priceId: priceId,
        mode: StripeCheckoutMode.Subscription,
      });
    if (!session) return;
    await stripe.redirectToCheckout({ sessionId: session.id });
  }, []);

  const handlePlanSelectionClick = useCallback(
    (priceId: string, isUpgrade: boolean) => {
      const planName =
        plans.find((plan) => plan.default_price?.id === priceId)?.name ||
        "Selected Plan";
      setSelectedPlan({
        priceId,
        name: planName,
        isUpgrade,
      });
      setShowConfirmModal(true);
    },
    [plans],
  );

  const handleConfirmPlanChange = useCallback(async () => {
    if (!selectedPlan) return;

    if (selectedPlan.priceId === "free") {
      await handleConfirmFreePlan();
    } else {
      status === SubscriptionStatus.Active
        ? await handleChangePlan(selectedPlan.priceId)
        : await handleSubscribe(selectedPlan.priceId);
    }

    setShowConfirmModal(false);
  }, [
    handleChangePlan,
    handleConfirmFreePlan,
    handleSubscribe,
    selectedPlan,
    status,
  ]);

  const handleResumeSubscription = useCallback(() => {
    setShowResumeModal(true);
  }, []);

  const handleConfirmResume = useCallback(async () => {
    await resumeSubscription();
    await fetchSubscriptionData();
    setShowResumeModal(false);
  }, [fetchSubscriptionData]);

  const formattedPlans = useMemo(() => {
    const mappedPlans = plans.map(
      (product: any) =>
        ({
          label: product.name,
          interval: product.default_price.recurring.interval,
          price: (product.default_price.unit_amount / 100).toString(),
          priceId: product.default_price.id,
          feature: {
            lifetimeCredit: product.metadata.lifetime_credit,
            monthlyCredit: product.metadata.monthly_credit,
            storageLimit: product.metadata.storage_limit,
          },
        }) as SubscriptionPlan,
    );

    // Custom sorting to ensure plans are in order: Standard -> Professional
    return mappedPlans.sort((a, b) => {
      // Standard comes first
      if (a.label === "Standard") return -1;
      if (b.label === "Standard") return 1;

      // Then Professional
      if (a.label === "Professional") return -1;
      if (b.label === "Professional") return 1;

      // Then sort by price as fallback
      return parseInt(a.price as string) - parseInt(b.price as string);
    });
  }, [plans]);

  const freePlanButtonLabel = useMemo(() => {
    if (status === SubscriptionStatus.Active) {
      if (cancel_at_period_end) {
        return `Downgrades on ${formatDate(current_period_end!)}`;
      }
      return "Downgrade plan";
    }

    if (free_plan_status === FreePlanStatus.Subscribed) {
      return "Current plan";
    }

    return "Select Plan";
  }, [cancel_at_period_end, current_period_end, free_plan_status, status]);

  const subscriptionPlanLabel = useCallback(
    (priceId: string, price: number) => {
      if (status === SubscriptionStatus.Active && stripe_price_id === priceId) {
        if (cancel_at_period_end || scheduled_plan_change) {
          return "Resume";
        }
        return "Current plan";
      }

      if (scheduled_plan_change && scheduled_price_id === priceId) {
        return `Downgrades on ${formatDate(scheduled_effective_date!)}`;
      }

      if (priceId === "free" && cancel_at_period_end) {
        return `Downgrades on ${formatDate(current_period_end!)}`;
      }

      if (
        free_plan_status === FreePlanStatus.Subscribed ||
        parseInt(subscriptionPrice!) < price
      ) {
        return "Upgrade plan";
      }

      if (parseInt(subscriptionPrice!) > price) {
        return "Downgrade plan";
      }

      return "Select plan";
    },
    [
      cancel_at_period_end,
      current_period_end,
      free_plan_status,
      scheduled_effective_date,
      scheduled_plan_change,
      scheduled_price_id,
      subscriptionPrice,
      status,
      stripe_price_id,
    ],
  );

  const getPlanAction = useCallback(
    (priceId: string, price: number) => {
      if (status === SubscriptionStatus.Active && stripe_price_id === priceId) {
        if (cancel_at_period_end || scheduled_plan_change) {
          return () => handleResumeSubscription();
        }
        return undefined;
      }

      if (scheduled_plan_change && scheduled_price_id === priceId) {
        return undefined;
      }

      if (priceId === "free" && cancel_at_period_end) {
        return undefined;
      }

      if (
        free_plan_status === FreePlanStatus.Subscribed ||
        parseInt(subscriptionPrice!) < price
      ) {
        return () => handlePlanSelectionClick(priceId, true);
      }

      if (parseInt(subscriptionPrice!) > price) {
        return () => handlePlanSelectionClick(priceId, false);
      }

      return () => handlePlanSelectionClick(priceId, false);
    },
    [
      cancel_at_period_end,
      free_plan_status,
      handlePlanSelectionClick,
      handleResumeSubscription,
      scheduled_plan_change,
      scheduled_price_id,
      subscriptionPrice,
      status,
      stripe_price_id,
    ],
  );

  const currentPlanName = useMemo(() => {
    if (status === SubscriptionStatus.Active) {
      return (
        plans.find((plan) => plan.default_price?.id === stripe_price_id)
          ?.name || "Current Plan"
      );
    }
    return "Free";
  }, [plans, status, stripe_price_id]);

  const effectiveDate = useMemo(() => {
    if (current_period_end) {
      return formatDate(current_period_end);
    }
    return "";
  }, [current_period_end]);

  return (
    <div className={classNames("flex flex-col gap-4")}>
      {showHeader && (
        <p
          className={classNames(
            "text-normal font-semibold text-muted-secondary",
          )}
        >
          Subscription plans
        </p>
      )}
      {status === SubscriptionStatus.Active && (
        <>
          {cancel_at_period_end && current_period_end && (
            <div
              className={classNames(
                "rounded-lg border border-amber-200 bg-amber-50 p-3 text-amber-700",
              )}
            >
              Scheduled to downgrade to{" "}
              <span className="font-semibold">Free</span> plan on{" "}
              {formatDate(current_period_end)}
            </div>
          )}
          {scheduled_plan_change &&
            scheduled_price_id &&
            scheduled_effective_date && (
              <div
                className={classNames(
                  "rounded-lg border border-amber-200 bg-amber-50 p-3 text-amber-700",
                )}
              >
                Scheduled to downgrade to{" "}
                <span className="font-semibold">
                  {plans.find(
                    (plan) => plan.default_price?.id === scheduled_price_id,
                  )?.name || "new plan"}
                </span>{" "}
                plan on {formatDate(scheduled_effective_date)}
              </div>
            )}
        </>
      )}
      <div className={classNames("grid grid-cols-2 gap-5")}>
        <SubscriptionPlanCard
          plan={FreePlan}
          handleCheckout={
            free_plan_status !== FreePlanStatus.Subscribed
              ? handleFreePlan
              : undefined
          }
          buttonLabel={freePlanButtonLabel}
          isDisabled={free_plan_status === FreePlanStatus.Subscribed}
        />
        {formattedPlans.map((plan: SubscriptionPlan) => (
          <SubscriptionPlanCard
            key={plan.label}
            plan={plan}
            buttonLabel={subscriptionPlanLabel(
              plan.priceId as string,
              parseInt(plan.price as string),
            )}
            isDisabled={stripe_price_id === plan.priceId}
            handleCheckout={getPlanAction(
              plan.priceId as string,
              parseInt(plan.price as string),
            )}
          />
        ))}
        <SubscriptionPlanCard plan={CustomPlan} />
      </div>

      {selectedPlan && (
        <SubscriptionConfirmationModal
          isOpen={showConfirmModal}
          onClose={() => setShowConfirmModal(false)}
          onConfirm={handleConfirmPlanChange}
          actionType={
            selectedPlan.isUpgrade
              ? SubscriptionActionType.UPGRADE
              : SubscriptionActionType.DOWNGRADE
          }
          currentPlanName={currentPlanName}
          newPlanName={selectedPlan.name}
          effectiveDate={!selectedPlan.isUpgrade ? effectiveDate : undefined}
        />
      )}

      <SubscriptionConfirmationModal
        isOpen={showResumeModal}
        onClose={() => setShowResumeModal(false)}
        onConfirm={handleConfirmResume}
        actionType={SubscriptionActionType.RESUME}
        currentPlanName={currentPlanName}
      />
    </div>
  );
};
