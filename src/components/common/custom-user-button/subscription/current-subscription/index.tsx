import { FunctionComponent, PropsWithChildren, useMemo } from "react";
import classNames from "classnames";
import { SubscriptionList } from "@/components/common/custom-user-button/subscription/current-subscription/SubscriptionList";
import { StripeProduct, SubscriptionStatus } from "@/types/dashboard";
import { FreePlan } from "@/shared/constants";
import { FreePlanStatus } from "@/types/dashboard/subscription";
import { useSubscriptionStore } from "@/stores/useSubscriptionStore";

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
  } = useSubscriptionStore();

  const currentPlanName = useMemo(() => {
    if (status === SubscriptionStatus.Active) {
      return plans.find((plan) => plan?.default_price?.id === stripe_price_id)
        ?.name;
    }

    if (free_plan_status === FreePlanStatus.Subscribed) {
      return "Free plan";
    }

    return "Not subscribed";
  }, [plans, free_plan_status, status, stripe_price_id]);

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

  return (
    <div className={classNames("flex flex-col gap-5")}>
      <p className={classNames("text-base font-semibold text-muted-secondary")}>
        Current subscription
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
                currentValue: price ? price.toString() : "-",
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
