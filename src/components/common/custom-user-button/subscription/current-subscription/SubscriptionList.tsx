import { FunctionComponent, PropsWithChildren } from "react";
import classNames from "classnames";
import { SubscriptionFeature } from "@/types/user-profile";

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
            {item.currentValue}
          </span>
        )}
        {item.value && <span>{item.value}</span>}
      </p>
    </div>
  );
};
