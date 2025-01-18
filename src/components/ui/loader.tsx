import classNames from "classnames";
import { FunctionComponent, PropsWithChildren } from "react";

type Props = {
  className?: string;
};

export const Loader: FunctionComponent<PropsWithChildren<Props>> = ({
  className,
}) => {
  return (
    <div
      className={classNames(
        "size-10 animate-spin rounded-full border-4 border-light-tertiary border-t-primary",
        className,
      )}
    />
  );
};
