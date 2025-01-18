import classNames from "classnames";
import { FunctionComponent, PropsWithChildren } from "react";

type Props = {};

export const FAQHeader: FunctionComponent<PropsWithChildren<Props>> = () => {
  return (
    <div className={classNames("flex flex-col gap-3 md:gap-5")}>
      <p className={classNames("font-optima text-3xl font-bold md:text-5xl")}>
        FAQs
      </p>
      <p
        className={classNames(
          "text-lg leading-7 text-muted md:max-w-3xl md:text-xl",
        )}
      >
        If you have questions or are encountering any problem, you may try to
        find a solution with the following topics and common issues:
      </p>
    </div>
  );
};
