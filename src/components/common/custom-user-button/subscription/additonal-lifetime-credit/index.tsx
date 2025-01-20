import {
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  useMemo,
} from "react";
import classNames from "classnames";
import { CreditList } from "@/components/common/custom-user-button/subscription/current-subscription/CreditList";
import { LifetimeCredit } from "@/types/user-profile";
import { fetchCheckoutSession } from "@/services/subscription-service";
import { StripeCheckoutMode } from "@/shared/constants";
import { useAuth } from "@clerk/nextjs";
import { stripeClient } from "@/configs/stripe";
import { StripeCheckoutSession } from "@stripe/stripe-js";
import { StripeProduct } from "@/types/dashboard";

type Props = {
  lifetimeCredits: StripeProduct[];
};

export const AdditionalLifetimeCreditSection: FunctionComponent<
  PropsWithChildren<Props>
> = ({ lifetimeCredits }) => {
  const { getToken } = useAuth();

  const handleBuyCredits = useCallback(
    async (priceId: string) => {
      const token = await getToken();
      const stripe = await stripeClient;

      if (!token || !stripe) return;

      const session: StripeCheckoutSession | undefined =
        await fetchCheckoutSession(
          {
            priceId: priceId,
            mode: StripeCheckoutMode.Payment,
          },
          token,
        );
      if (!session) return;
      await stripe.redirectToCheckout({ sessionId: session.id });
    },
    [getToken],
  );

  const formattedCredits = useMemo(
    () =>
      lifetimeCredits
        .map(
          (credit: any) =>
            ({
              productName: credit.name,
              price: (
                (credit?.default_price?.unit_amount ?? 0) / 100
              ).toString(),
              priceId: credit?.default_price?.id,
            }) as LifetimeCredit,
        )
        .reverse(),
    [lifetimeCredits],
  );

  return (
    <div className={classNames("flex flex-col space-y-6")}>
      <div className={classNames("flex flex-col gap-2")}>
        <p
          className={classNames("text-base font-semibold text-muted-secondary")}
        >
          Additional lifetime credits
        </p>
        <p className={classNames("text-sm font-normal text-muted")}>
          The credits attached to the subscription options last until the end of
          every monthly billing cycle. You can purchase additional lifetime
          credits which never expire.
        </p>
      </div>
      <div className={classNames("flex flex-col rounded-lg border p-4")}>
        {formattedCredits.map((credit: LifetimeCredit) => (
          <CreditList
            key={credit.priceId}
            lifetimeCredit={credit}
            handleCheckout={handleBuyCredits}
          />
        ))}
        <CreditList
          lifetimeCredit={{
            productName: "Custom",
            price: "Flexible",
            priceId: "Custom",
          }}
        />
      </div>
    </div>
  );
};
