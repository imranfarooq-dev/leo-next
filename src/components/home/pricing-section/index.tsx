import { FunctionComponent, PropsWithChildren, useCallback } from "react";
import classNames from "classnames";
import { PricingHeader } from "@/components/home/pricing-section/PricingHeader";
import { PricingCard } from "@/components/home/pricing-section/PricingCard";
import { CreditPricings, Pricings } from "@/data/landing-page";
import { Pricing } from "@/types/landing-page";
import { ROUTES } from "@/shared/routes";
import { useRouter } from "next/router";

type Props = {};

export const PricingSection: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  const router = useRouter();

  const handleGetStartedClick = useCallback(
    (buttonText: string) => {
      if (buttonText === "Contact us") {
        window.location.href = "mailto:jon@tryleo.ai";
      } else {
        router.push(ROUTES.dashboard);
      }
    },
    [router],
  );

  return (
    <div
      id={"pricing"}
      className={classNames("flex flex-col px-6 py-9 lg:p-20")}
    >
      <PricingHeader />
      <div
        className={classNames(
          "md:grid-col-2 mt-6 grid h-full grid-cols-1 gap-5 lg:mx-auto lg:mt-14 lg:grid-cols-3 lg:gap-8 xl:grid-cols-4",
        )}
      >
        {Pricings.map((pricing: Pricing, index: number) => (
          <PricingCard
            key={`${index}-${pricing.title}`}
            type={pricing.type}
            label={pricing.label}
            title={pricing.title}
            priceSection={pricing.priceSection}
            textSection={pricing.textSection}
            buttonText={pricing.buttonText}
            buttonClick={() => handleGetStartedClick(pricing.buttonText)}
            features={pricing.features}
          />
        ))}
      </div>

      <div
        className={classNames(
          "mt-6 grid grid-cols-1 gap-5 rounded-xl border p-5 md:mt-14 md:grid-cols-2 md:px-28 md:py-10",
        )}
      >
        <div className={classNames("flex flex-col gap-2 md:gap-6")}>
          <p className={classNames("text-xl font-bold md:text-2xl")}>
            Additional lifetime credits
          </p>
          <p className={classNames("text-sm text-muted md:text-base")}>
            The credits attached to the subscription options last until the end
            of every monthly billing cycle. Users with additional needs can
            purchase extra lifetime credits which never expire.
          </p>
        </div>
        <div className={classNames("md:px-8 md:py-6")}>
          {CreditPricings.map((pricing) => (
            <div
              key={pricing.credit}
              className={classNames(
                "flex justify-between border-b py-3 first:pt-0 last:border-none last:pb-0",
                "text-base text-muted-secondary",
              )}
            >
              <p>{pricing.credit}</p>
              <p>{pricing.amount}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
