import {
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import Modal from "@/components/ui/Modal";
import classNames from "classnames";
import { useSubscriptionContext } from "@/contexts/useSubscriptionContext";
import Image from "next/image";
import MutedCross from "@/assets/icon/muted-cross.svg";
import { Button } from "@/components/ui/Button";
import { SubscriptionAction } from "@/contexts/actions";
import { SubscriptionPlanCard } from "@/components/common/custom-user-button/subscription/subscription-plan/SubscriptionPlanCard";
import { CustomPlan, FreePlan } from "@/data/user-profile";
import {
  FreePlanStatus,
  SubscriptionStatus,
} from "@/types/dashboard/subscription";
import { SubscriptionPlan } from "@/types/user-profile";
import { useAuth } from "@clerk/nextjs";
import {
  changeSubscriptionPlan,
  fetchCheckoutSession,
  fetchPricing,
  selectFreeSubscriptionPlan,
} from "@/services/subscription-service";
import { stripeClient } from "@/configs/stripe";
import { StripeCheckoutSession } from "@stripe/stripe-js";
import { StripeCheckoutMode } from "@/shared/constants";
import { StripeProduct } from "@/types/dashboard";
import Logo from "@/assets/logo.svg";

export const PricingModal: FunctionComponent<PropsWithChildren> = () => {
  const [plans, setPlans] = useState<StripeProduct[]>([]);

  const {
    state: { showPricingModal },
    dispatch,
  } = useSubscriptionContext();

  const {
    state: { showInitialPricingModal },
  } = useSubscriptionContext();

  const {
    state: { subscription },
    fetchSubscriptionStatusInfo,
  } = useSubscriptionContext();

  const { getToken } = useAuth();

  const fetchStripeProducts = useCallback(async (signal: AbortSignal) => {
    const stripeProduct = await fetchPricing(signal);
    if (!stripeProduct) return;

    const monthlyPlans = stripeProduct.filter(
      (stripeProduct: any) => !!stripeProduct?.default_price?.recurring,
    );

    setPlans(monthlyPlans);
  }, []);

  const handleFreePlan = useCallback(async () => {
    const token = await getToken();

    if (!token) return;

    const updatedPlan = await selectFreeSubscriptionPlan(token);
    if (!updatedPlan) return;

    await fetchSubscriptionStatusInfo();
    dispatch({ type: SubscriptionAction.SetPricingModal, payload: false });
    dispatch({
      type: SubscriptionAction.SetInitialPricingModal,
      payload: false,
    });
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
      dispatch({ type: SubscriptionAction.SetPricingModal, payload: false });
      dispatch({
        type: SubscriptionAction.SetInitialPricingModal,
        payload: false,
      });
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

  const handleCloseModal = useCallback(() => {
    dispatch({ type: SubscriptionAction.SetPricingModal, payload: false });
    dispatch({
      type: SubscriptionAction.SetInitialPricingModal,
      payload: false,
    });
  }, [dispatch]);

  useEffect(() => {
    const controller = new AbortController();
    fetchStripeProducts(controller.signal);

    return () => controller.abort();
  }, [fetchStripeProducts]);
  return (
    <Modal
      isOpen={showPricingModal || showInitialPricingModal}
      className={"sm:!max-w-5xl"}
    >
      <div className={classNames("flex flex-col gap-5")}>
        <div className={classNames("flex items-center justify-between gap-3")}>
          <p className={classNames("text-left text-2xl font-bold")}>
            {showInitialPricingModal
              ? "Choose a plan to get started"
              : "Choose a plan"}
          </p>
          {showPricingModal && (
            <Button
              variant={"text"}
              className={classNames("!p-1")}
              onClick={handleCloseModal}
            >
              <Image src={MutedCross} alt={"muted-cross-icon"} />
            </Button>
          )}
        </div>
        {showInitialPricingModal && (
          <div
            className={classNames(
              "flex items-center gap-4 rounded-lg border border-light bg-light-foreground p-3 text-primary",
            )}
          >
            <div
              className={classNames(
                "flex size-12 flex-col items-center justify-center rounded-full bg-orange-light",
              )}
            >
              <Image src={Logo} alt={"logo"} width={28} height={28} />
            </div>
            <p className={classNames("flex")}>
              <span className={classNames("mr-2 font-bold")}>
                Try Leo for free!
              </span>{" "}
              All new users receive 10 lifetime credits.
            </p>
          </div>
        )}
        <div className={classNames("grid grid-cols-4 gap-5")}>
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
    </Modal>
  );
};
