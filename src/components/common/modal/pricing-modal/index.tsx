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
import Image from "next/image";
import MutedCross from "@/assets/icon/muted-cross.svg";
import { Button } from "@/components/ui/Button";
import { SubscriptionPlanCard } from "@/components/common/custom-user-button/subscription/subscription-plan/SubscriptionPlanCard";
import { CustomPlan, FreePlan } from "@/data/user-profile";
import {
  FreePlanStatus,
  SubscriptionStatus,
} from "@/types/dashboard/subscription";
import { SubscriptionPlan } from "@/types/user-profile";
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
import { useSubscriptionStore } from "@/stores/useSubscriptionStore";

export const PricingModal: FunctionComponent<PropsWithChildren> = () => {
  const [plans, setPlans] = useState<StripeProduct[]>([]);

  const {
    showPricingModal,
    showInitialPricingModal,
    status,
    free_plan_status,
    stripe_price_id,
    price: subscriptionPrice,
    fetchSubscriptionData,
    setPricingModal,
    setInitialPricingModal,
  } = useSubscriptionStore();

  const fetchStripeProducts = useCallback(async (signal: AbortSignal) => {
    const stripeProduct = await fetchPricing(signal);
    if (!stripeProduct) return;

    const monthlyPlans = stripeProduct.filter(
      (stripeProduct: any) => !!stripeProduct?.default_price?.recurring,
    );

    setPlans(monthlyPlans);
  }, []);

  const handleFreePlan = useCallback(async () => {
    setPricingModal(false);
    setInitialPricingModal(false);

    await selectFreeSubscriptionPlan();
    await fetchSubscriptionData();
  }, [fetchSubscriptionData, setInitialPricingModal, setPricingModal]);

  const handleChangePlan = useCallback(async (priceId: string) => {
    const updatedPlan = await changeSubscriptionPlan({
      priceId: priceId,
    });
    if (!updatedPlan) return;
  }, []);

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

  const handlePlanSelection = useCallback(
    async (priceId: string) => {
      status === SubscriptionStatus.Active
        ? await handleChangePlan(priceId)
        : await handleSubscribe(priceId);

      await fetchSubscriptionData();
      setPricingModal(false);
      setInitialPricingModal(false);
    },
    [
      fetchSubscriptionData,
      handleChangePlan,
      handleSubscribe,
      status,
      setPricingModal,
      setInitialPricingModal,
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
        .sort((a, b) => {
          // Sort plans in the order of Standard -> Professional
          if (a.label === "Standard" && b.label === "Professional") return -1;
          if (a.label === "Professional" && b.label === "Standard") return 1;
          return 0;
        }),
    [plans],
  );

  const freePlanButtonLabel = useMemo(() => {
    if (status === SubscriptionStatus.Active) {
      return "Downgrade plan";
    }

    if (free_plan_status === FreePlanStatus.Subscribed) {
      return "Current plan";
    }

    return "Select plan";
  }, [free_plan_status, status]);

  const subscriptionPlanLabel = useCallback(
    (priceId: string, price: number) => {
      if (status === SubscriptionStatus.Active && stripe_price_id === priceId) {
        return "Current plan";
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
    [free_plan_status, subscriptionPrice, status, stripe_price_id],
  );

  const handleCloseModal = useCallback(() => {
    setPricingModal(false);
    setInitialPricingModal(false);
  }, [setInitialPricingModal, setPricingModal]);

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
              <Image
                src={MutedCross}
                alt={"muted-cross-icon"}
                unoptimized={true}
              />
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
              <Image
                src={Logo}
                alt={"logo"}
                width={28}
                height={28}
                unoptimized={true}
              />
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
              handleCheckout={() => handlePlanSelection(plan.priceId as string)}
            />
          ))}
          <SubscriptionPlanCard plan={CustomPlan} />
        </div>
      </div>
    </Modal>
  );
};
