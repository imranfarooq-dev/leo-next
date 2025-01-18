import React, { FunctionComponent, PropsWithChildren } from "react";
import classNames from "classnames";

type Props = {
  config: {
    url: string;
    position: { x: number; y: number };
  };
};

export const HyperlinkTooltip: FunctionComponent<PropsWithChildren<Props>> = ({
  config,
}) => {
  return (
    <p
      className={classNames(
        "absolute max-w-80 truncate rounded-lg bg-primary px-3 py-1 text-xs text-white shadow-lg transition duration-300 ease-in-out",
      )}
      style={{ left: config.position.x, top: config.position.y }}
    >
      {config.url}
    </p>
  );
};
