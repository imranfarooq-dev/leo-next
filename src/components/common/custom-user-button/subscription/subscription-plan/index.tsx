import {
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  useMemo,
} from "react";
import classNames from "classnames";
import { SubscriptionPlanCard } from "@/components/common/custom-user-button/subscription/subscription-plan/SubscriptionPlanCard";
import { SubscriptionPlan } from "@/types/user-profile";
import {
  fetchCheckoutSession,
  changeSubscriptionPlan,
  selectFreeSubscriptionPlan,
} from "@/services/subscription-service";
import { CustomPlan, FreePlan } from "@/data/user-profile";
import { stripeClient } from "@/configs/stripe";
import { StripeCheckoutSession } from "@stripe/stripe-js";
import { StripeCheckoutMode } from "@/shared/constants";
import { useAuth } from "@clerk/nextjs";
import { StripeProduct, SubscriptionStatus } from "@/types/dashboard";
import { useSubscriptionContext } from "@/contexts/useSubscriptionContext";
import { FreePlanStatus } from "@/types/dashboard/subscription";

type Props = { plans: StripeProduct[] };

export const SubscriptionPlanSection: FunctionComponent<
  PropsWithChildren<Props>
> = ({ plans }) => {
  const {
    state: { subscription },
    fetchSubscriptionStatusInfo,
  } = useSubscriptionContext();
  const { getToken } = useAuth();

  const handleFreePlan = useCallback(async () => {
    const token = await getToken();

    if (!token) return;

    const updatedPlan = await selectFreeSubscriptionPlan(token);
    if (!updatedPlan) return;

    await fetchSubscriptionStatusInfo();
  }, [fetchSubscriptionStatusInfo, getToken]);

  const handleChangePlan = useCallback(
    async (priceId: string) => {
      const token = await getToken();

      if (!token) return;

      const updatedPlan = await changeSubscriptionPlan(
        {
          priceId: priceId,
        },
        token,
      );
      if (!updatedPlan) return;
    },
    [getToken],
  );

  const handleSubscribe = useCallback(
    async (priceId: string) => {
      const token = await getToken();
      const stripe = await stripeClient;

      if (!token || !stripe) return;

      const session: StripeCheckoutSession | undefined =
        await fetchCheckoutSession(
          {
            priceId: priceId,
            mode: StripeCheckoutMode.Subscription,
          },
          token,
        );
      if (!session) return;
      await stripe.redirectToCheckout({ sessionId: session.id });
    },
    [getToken],
  );

  const handlePlanSelection = useCallback(
    async (priceId: string) => {
      subscription.status === SubscriptionStatus.Active
        ? await handleChangePlan(priceId)
        : await handleSubscribe(priceId);

      await fetchSubscriptionStatusInfo();
    },
    [
      fetchSubscriptionStatusInfo,
      handleChangePlan,
      handleSubscribe,
      subscription.status,
    ],
  );

  const formattedPlans = useMemo(
    () =>
      plans
        .map(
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
        )
        .reverse(),
    [plans],
  );

  const freePlanButtonLabel = useMemo(() => {
    if (subscription.status === SubscriptionStatus.Active) {
      return "Downgrade Plan";
    }

    if (subscription.free_plan_status === FreePlanStatus.Subscribed) {
      return "Current plan";
    }

    return "Select Plan";
  }, [subscription.free_plan_status, subscription.status]);

  const subscriptionPlanLabel = useCallback(
    (priceId: string, price: number) => {
      if (
        subscription.status === SubscriptionStatus.Active &&
        subscription.stripe_price_id === priceId
      ) {
        return "Current plan";
      }

      if (
        subscription.free_plan_status === FreePlanStatus.Subscribed ||
        parseInt(subscription.price!) < price
      ) {
        return "Upgrade plan";
      }

      if (parseInt(subscription.price!) > price) {
        return "Downgrade plan";
      }

      return "Select plan";
    },
    [
      subscription.free_plan_status,
      subscription.price,
      subscription.status,
      subscription.stripe_price_id,
    ],
  );

  return (
    <div className={classNames("flex flex-col gap-4")}>
      <p
        className={classNames("text-normal font-semibold text-muted-secondary")}
      >
        Subscription plans
      </p>
      <div className={classNames("grid grid-cols-2 gap-5")}>
        <SubscriptionPlanCard
          plan={FreePlan}
          handleCheckout={handleFreePlan}
          buttonLabel={freePlanButtonLabel}
          isDisabled={
            subscription.free_plan_status === FreePlanStatus.Subscribed
          }
        />
        {formattedPlans.map((plan: SubscriptionPlan) => (
          <SubscriptionPlanCard
            key={plan.label}
            plan={plan}
            buttonLabel={subscriptionPlanLabel(
              plan.priceId as string,
              parseInt(plan.price as string),
            )}
            isDisabled={subscription.stripe_price_id === plan.priceId}
            handleCheckout={() => handlePlanSelection(plan.priceId as string)}
          />
        ))}
        <SubscriptionPlanCard plan={CustomPlan} />
      </div>
    </div>
  );
};
