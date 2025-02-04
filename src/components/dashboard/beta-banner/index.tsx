import classNames from "classnames";
import { FunctionComponent } from "react";

export const BetaBanner: FunctionComponent = () => {
  return (
    <div
      className={classNames(
        "w-full bg-orange px-6 py-1.5 text-center text-sm text-white",
      )}
    >
      Leo is currently in beta. Please report any issues to{" "}
      <a href="mailto:jon@tryleo.ai" className="underline hover:text-white/90">
        jon@tryleo.ai
      </a>
    </div>
  );
};
