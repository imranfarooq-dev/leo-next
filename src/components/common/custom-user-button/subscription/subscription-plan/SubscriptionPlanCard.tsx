import { FunctionComponent, PropsWithChildren } from "react";
import classNames from "classnames";
import { Button } from "@/components/ui/Button";
import { SubscriptionPlan } from "@/types/user-profile";
import { CONTACT_EMAIL } from "@/shared/constants";

// Format number with thousands separators
const formatNumber = (value: string | number): string => {
  // Check if value is actually a valid number before formatting
  if (
    !isNaN(Number(value)) &&
    value !== null &&
    value !== undefined &&
    value.toString() !== ""
  ) {
    return Number(value).toLocaleString();
  }
  // Return the original value as string if it's not a valid number
  return value?.toString() || "";
};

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
          {/* {plan.feature.lifetimeCredit && (
            <p>{`${plan.feature.lifetimeCredit} lifetime credits`}</p>
          )} */}
          {plan.feature.monthlyCredit && (
            <p>{`Monthly credits: ${formatNumber(plan.feature.monthlyCredit)}`}</p>
          )}
          {plan.feature.storageLimit && (
            <p>{`Storage: ${formatNumber(plan.feature.storageLimit)} images`}</p>
          )}
        </div>
      </div>
      <p className={classNames("text-xl font-bold")}>
        {plan.price ? `$${plan.price}` : "Flexible"}
        {plan.interval && (
          <span
            className={classNames("text-sm font-normal text-muted-secondary")}
          >
            {`/${plan.interval}`}
          </span>
        )}
      </p>
      {buttonLabel === "Current plan" ? (
        <Button
          disabled
          className={classNames(
            "cursor-not-allowed text-sm font-medium opacity-70",
          )}
        >
          Current plan
        </Button>
      ) : buttonLabel?.startsWith("Downgrades on") ? (
        <Button
          disabled
          className={classNames(
            "cursor-not-allowed bg-amber-500 text-sm font-medium text-white opacity-90 hover:bg-amber-500",
          )}
        >
          {buttonLabel}
        </Button>
      ) : buttonLabel === "Resume" ? (
        <Button
          onClick={handleCheckout}
          className={classNames(
            "bg-blue-500 text-sm font-medium text-white hover:bg-blue-600",
          )}
        >
          {buttonLabel}
        </Button>
      ) : handleCheckout ? (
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
          {buttonLabel ?? "Contact us"}
        </a>
      )}
    </div>
  );
};
