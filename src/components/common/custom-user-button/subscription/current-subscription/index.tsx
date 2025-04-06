import { FunctionComponent, PropsWithChildren, useMemo, useState } from "react";
import classNames from "classnames";
import { SubscriptionList } from "@/components/common/custom-user-button/subscription/current-subscription/SubscriptionList";
import { StripeProduct, SubscriptionStatus } from "@/types/dashboard";
import { FreePlan } from "@/shared/constants";
import { FreePlanStatus } from "@/types/dashboard/subscription";
import { useSubscriptionStore } from "@/stores/useSubscriptionStore";
import { Button } from "@/components/ui/Button";
import { resumeSubscription } from "@/services/subscription-service";
import {
  SubscriptionConfirmationModal,
  SubscriptionActionType,
} from "@/components/common/modal/subscription-confirmation-modal";

// Format date as "3 May 2025"
const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

type Props = { plans: StripeProduct[] };

export const CurrentSubscriptionSection: FunctionComponent<
  PropsWithChildren<Props>
> = ({ plans }) => {
  const {
    lifetime_credits,
    monthly_credits,
    numberOfImages,
    status,
    free_plan_status,
    stripe_price_id,
    current_period_end,
    price,
    cancel_at_period_end,
    scheduled_plan_change,
    scheduled_price_id,
    scheduled_effective_date,
    fetchSubscriptionData,
  } = useSubscriptionStore();

  const [showResumeModal, setShowResumeModal] = useState(false);

  const currentPlanName = useMemo(() => {
    if (status === SubscriptionStatus.Active) {
      return plans.find((plan) => plan?.default_price?.id === stripe_price_id)
        ?.name;
    }

    if (free_plan_status === FreePlanStatus.Subscribed) {
      return "Free";
    }

    return "Not subscribed";
  }, [plans, free_plan_status, status, stripe_price_id]);

  const scheduledPlanName = useMemo(() => {
    if (scheduled_plan_change && scheduled_price_id) {
      return (
        plans.find((plan) => plan?.default_price?.id === scheduled_price_id)
          ?.name || "Unknown plan"
      );
    }
    return null;
  }, [plans, scheduled_plan_change, scheduled_price_id]);

  const currentPlanFeatures = useMemo(() => {
    if (status !== SubscriptionStatus.Active) {
      return FreePlan;
    }

    const subscribedPlan = plans.find(
      (plan) => plan?.default_price?.id === stripe_price_id,
    )?.metadata;

    return {
      lifetime_credits: subscribedPlan?.lifetime_credit,
      monthly_credits: subscribedPlan?.monthly_credit,
      storage_limit: subscribedPlan?.storage_limit,
    };
  }, [plans, stripe_price_id, status]);

  const handleResumeClick = () => {
    setShowResumeModal(true);
  };

  const handleResumeConfirm = async () => {
    await resumeSubscription();
    await fetchSubscriptionData();
    setShowResumeModal(false);
  };

  return (
    <div className={classNames("flex flex-col gap-5")}>
      <p className={classNames("text-base font-semibold text-muted-secondary")}>
        Current subscription
      </p>
      <div className={classNames("flex flex-col gap-5 rounded-lg border p-4")}>
        <div className="flex items-center justify-between">
          <p
            className={classNames(
              "text-base font-semibold text-muted-secondary",
            )}
          >
            {currentPlanName}
          </p>
        </div>

        {cancel_at_period_end && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-amber-700">
            Scheduled to downgrade to{" "}
            <span className="font-semibold">Free</span> plan on{" "}
            {formatDate(current_period_end!)}
          </div>
        )}

        {scheduled_plan_change && scheduled_price_id && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-amber-700">
            Scheduled to downgrade to{" "}
            <span className="font-semibold">{scheduledPlanName}</span> plan on{" "}
            {formatDate(scheduled_effective_date!)}
          </div>
        )}

        <div className={classNames("grid grid-cols-2")}>
          <div className={classNames("flex flex-col gap-3 border-r pr-5")}>
            <SubscriptionList
              item={{
                label: "Remaining credits this month:",
                currentValue: monthly_credits.toString(),
                value: `/${currentPlanFeatures.monthly_credits}`,
              }}
            />
            <SubscriptionList
              item={{
                label: "Remaining lifetime credits:",
                currentValue: lifetime_credits.toString(),
              }}
            />
            <SubscriptionList
              item={{
                label: "Images in storage:",
                currentValue: numberOfImages.toString(),
                value: `/${currentPlanFeatures.storage_limit}`,
              }}
            />
          </div>
          <div className={classNames("flex flex-col gap-3 pl-5")}>
            <SubscriptionList
              item={{
                label: "Next invoice date:",
                currentValue:
                  status === SubscriptionStatus.Active
                    ? new Date(current_period_end!).toDateString()
                    : "-",
              }}
            />
            <SubscriptionList
              item={{
                label: "Next invoice amount:",
                currentValue:
                  price && !cancel_at_period_end ? price.toString() : "-",
              }}
            />
          </div>
        </div>

        {/* Add Resume Subscription Modal */}
        <SubscriptionConfirmationModal
          isOpen={showResumeModal}
          onClose={() => setShowResumeModal(false)}
          onConfirm={handleResumeConfirm}
          actionType={SubscriptionActionType.RESUME}
          currentPlanName={currentPlanName}
        />
      </div>
    </div>
  );
};
