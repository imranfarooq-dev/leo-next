import { FunctionComponent, PropsWithChildren, useMemo } from "react";
import classNames from "classnames";
import { SubscriptionList } from "@/components/common/custom-user-button/subscription/current-subscription/SubscriptionList";
import { useSubscriptionContext } from "@/contexts/useSubscriptionContext";
import { StripeProduct, SubscriptionStatus } from "@/types/dashboard";
import { FreePlan } from "@/shared/constants";
import { FreePlanStatus } from "@/types/dashboard/subscription";

type Props = { plans: StripeProduct[] };

export const CurrentSubscriptionSection: FunctionComponent<
  PropsWithChildren<Props>
> = ({ plans }) => {
  const {
    state: { credits, subscription, numberOfImages },
  } = useSubscriptionContext();

  const currentPlanName = useMemo(() => {
    if (subscription.status === SubscriptionStatus.Active) {
      return plans.find(
        (plan) => plan?.default_price?.id === subscription.stripe_price_id,
      )?.name;
    }

    if (subscription.free_plan_status === FreePlanStatus.Subscribed) {
      return "Free Plan";
    }

    return "Not Subscribed";
  }, [
    plans,
    subscription.free_plan_status,
    subscription.status,
    subscription.stripe_price_id,
  ]);

  const currentPlanFeatures = useMemo(() => {
    if (subscription.status !== SubscriptionStatus.Active) {
      return FreePlan;
    }

    const subscribedPlan = plans.find(
      (plan) => plan?.default_price?.id === subscription.stripe_price_id,
    )?.metadata;

    return {
      lifetime_credits: subscribedPlan?.lifetime_credit,
      monthly_credits: subscribedPlan?.monthly_credit,
      storage_limit: subscribedPlan?.storage_limit,
    };
  }, [plans, subscription]);

  return (
    <div className={classNames("flex flex-col gap-5")}>
      <p className={classNames("text-base font-semibold text-muted-secondary")}>
        Current Subscription
      </p>
      <div className={classNames("flex flex-col gap-5 rounded-lg border p-4")}>
        <p
          className={classNames("text-base font-semibold text-muted-secondary")}
        >
          {currentPlanName}
        </p>
        <div className={classNames("grid grid-cols-2")}>
          <div className={classNames("flex flex-col gap-3 border-r pr-5")}>
            <SubscriptionList
              item={{
                label: "Remaining credits this month:",
                currentValue: credits.monthly_credits.toString(),
                value: `/${currentPlanFeatures.monthly_credits}`,
              }}
            />
            <SubscriptionList
              item={{
                label: "Remaining lifetime credits:",
                currentValue: credits.lifetime_credits.toString(),
              }}
            />
            <SubscriptionList
              item={{
                label: "Remaining images in storage:",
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
                  subscription.status === SubscriptionStatus.Active
                    ? new Date(subscription.current_period_end!).toDateString()
                    : "-",
              }}
            />
            <SubscriptionList
              item={{
                label: "Next invoice amount:",
                currentValue: subscription.price
                  ? subscription.price.toString()
                  : "-",
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
