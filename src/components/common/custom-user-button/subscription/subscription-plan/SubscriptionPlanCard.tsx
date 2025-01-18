import { FunctionComponent, PropsWithChildren } from "react";
import classNames from "classnames";
import { Button } from "@/components/ui/Button";
import { SubscriptionPlan } from "@/types/user-profile";
import { CONTACT_EMAIL } from "@/shared/constants";

type Props = {
  plan: SubscriptionPlan;
  buttonLabel?: string;
  isDisabled?: boolean;
  handleCheckout?: () => void;
};

export const SubscriptionPlanCard: FunctionComponent<
  PropsWithChildren<Props>
> = ({ plan, handleCheckout, buttonLabel, isDisabled }) => {
  return (
    <div
      className={classNames(
        "flex flex-col gap-4 rounded-lg border p-5 text-left",
      )}
    >
      <div className={classNames("flex flex-1 flex-col gap-0.5")}>
        <p className={classNames("text-normal font-bold text-muted-secondary")}>
          {plan.label}
        </p>
        <div
          className={classNames(
            "flex flex-col gap-1 text-sm font-normal text-muted-secondary",
          )}
        >
          {plan.feature.lifetimeCredit && (
            <p>{`${plan.feature.lifetimeCredit} lifetime credits`}</p>
          )}
          {plan.feature.monthlyCredit && (
            <p>{`${plan.feature.monthlyCredit} monthly credits`}</p>
          )}
          {plan.feature.storageLimit && (
            <p>{`Storage Limits: ${plan.feature.storageLimit} images`}</p>
          )}
        </div>
      </div>
      <p className={classNames("text-xl font-bold")}>
        {plan.price ? `$${plan.price}` : "Custom Pricing"}
        {plan.interval && (
          <span
            className={classNames("text-sm font-normal text-muted-secondary")}
          >
            {`/${plan.interval}`}
          </span>
        )}
      </p>
      {handleCheckout ? (
        <Button
          disabled={isDisabled}
          onClick={handleCheckout}
          className={classNames("text-sm font-medium")}
        >
          {buttonLabel ?? "Select Plan"}
        </Button>
      ) : (
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className={classNames(
            "rounded-lg border py-2.5 text-center text-sm font-medium",
          )}
        >
          {buttonLabel ?? "Contact Us"}
        </a>
      )}
    </div>
  );
};
