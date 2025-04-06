import { FunctionComponent, PropsWithChildren } from "react";
import classNames from "classnames";
import { SubscriptionFeature } from "@/types/user-profile";

// Format number with thousands separators
const formatNumber = (value: string | number): string => {
  if (value === null || value === undefined || value === "") return "";

  const numValue = Number(value);
  if (!isNaN(numValue)) {
    return numValue.toLocaleString();
  }

  return value.toString();
};

// Format a value that might have a slash with numbers on both sides
const formatValueWithSlash = (value: string): string => {
  if (!value.includes("/")) return formatNumber(value);

  const parts = value.split("/");
  // Format both sides of the slash if they're numbers
  return `/${parts[1] ? formatNumber(parts[1].trim()) : ""}`;
};

type Props = {
  item: SubscriptionFeature;
};

export const SubscriptionList: FunctionComponent<PropsWithChildren<Props>> = ({
  item,
}) => {
  return (
    <div className={classNames("flex gap-3")}>
      <p className={classNames("flex-1 text-sm font-normal text-muted")}>
        {item.label}
      </p>
      <p className={classNames("text-sm font-normal text-muted-secondary")}>
        {item.currentValue && (
          <span
            className={classNames(
              "mr-0.5 rounded bg-light-foreground px-0.5 text-primary",
            )}
          >
            {formatNumber(item.currentValue)}
          </span>
        )}
        {item.value && (
          <span>
            {/* The value is already formatted with a slash at the beginning */}
            {item.value.startsWith("/")
              ? `/${formatNumber(item.value.substring(1))}`
              : formatNumber(item.value)}
          </span>
        )}
      </p>
    </div>
  );
};
