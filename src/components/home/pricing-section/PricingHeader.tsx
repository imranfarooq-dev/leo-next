import { FunctionComponent, PropsWithChildren } from "react";
import classNames from "classnames";

type Props = {};

export const PricingHeader: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  return (
    <div className={classNames("mx-auto flex flex-col")}>
      <p
        className={
          "mx-auto text-center font-optima text-3xl font-bold md:text-5xl"
        }
      >
        Pricing
      </p>
      <p
        className={classNames(
          "text-center text-lg text-muted md:max-w-3xl md:text-xl",
          "mt-3 md:mt-5",
        )}
      >
        Versatile pricing for every project
      </p>
    </div>
  );
};
