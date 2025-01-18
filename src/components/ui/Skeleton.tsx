import { FunctionComponent, PropsWithChildren } from "react";
import classNames from "classnames";

type Props = { className?: string };

export const Skeleton: FunctionComponent<PropsWithChildren<Props>> = ({
  className,
}) => {
  return (
    <div
      className={classNames(
        "h-8 w-full animate-pulse rounded-lg bg-light-tertiary",
        className,
      )}
    />
  );
};
