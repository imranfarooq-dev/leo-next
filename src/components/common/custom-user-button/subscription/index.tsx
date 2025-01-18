import {
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  useEffect,
  useState,
} from "react";
import classNames from "classnames";
import { CurrentSubscriptionSection } from "@/components/common/custom-user-button/subscription/current-subscription";
import { AdditionalLifetimeCreditSection } from "@/components/common/custom-user-button/subscription/additonal-lifetime-credit";
import { SubscriptionPlanSection } from "@/components/common/custom-user-button/subscription/subscription-plan";
import { CancelSubscription } from "@/components/common/custom-user-button/subscription/cancel-subscription";
import { fetchPricing } from "@/services/subscription-service";
import { StripeProduct, SubscriptionStatus } from "@/types/dashboard";
import { useSubscriptionContext } from "@/contexts/useSubscriptionContext";

type Props = {};

export const SubscriptionContent: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  const [products, setProducts] = useState<{
    plan: StripeProduct[];
    lifetimeCredit: StripeProduct[];
  }>({ plan: [], lifetimeCredit: [] });

  const {
    state: { subscription },
  } = useSubscriptionContext();

  const fetchStripeProducts = useCallback(async (signal: AbortSignal) => {
    const stripeProduct = await fetchPricing(signal);
    if (!stripeProduct) return;

    const lifetimeCredit = stripeProduct.filter(
      (stripeProduct: any) => !stripeProduct?.default_price?.recurring,
    );

    const monthlyPlans = stripeProduct.filter(
      (stripeProduct: any) => !!stripeProduct?.default_price?.recurring,
    );

    setProducts({ plan: monthlyPlans, lifetimeCredit });
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchStripeProducts(controller.signal);

    return () => controller.abort();
  }, [fetchStripeProducts]);
  return (
    <div className={classNames("flex flex-col space-y-6")}>
      <CurrentSubscriptionSection plans={products.plan} />
      <AdditionalLifetimeCreditSection
        lifetimeCredits={products.lifetimeCredit}
      />
      <SubscriptionPlanSection plans={products.plan} />
      {subscription.status === SubscriptionStatus.Active && (
        <CancelSubscription />
      )}
    </div>
  );
};
