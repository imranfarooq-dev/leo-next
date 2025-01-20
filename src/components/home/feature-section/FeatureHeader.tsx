import classNames from "classnames";
import { FunctionComponent, PropsWithChildren } from "react";

type Props = {};

export const FeatureHeader: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  return (
    <div
      className={classNames(
        "mt-2 flex flex-col items-center justify-center gap-3 md:mt-5 md:gap-5",
        "px-5 py-6 md:px-24 md:py-14",
      )}
    >
      <p
        className={classNames(
          "mx-auto text-center font-optima text-3xl font-bold md:text-5xl",
        )}
      >
        Enhance your workflow with Leo
      </p>
      <p
        className={classNames(
          "text-center text-lg text-muted md:max-w-3xl md:text-xl",
        )}
      >
        Accelerate your research with Leo’s unique, all-in-one transcription and
        document management platform
      </p>
    </div>
  );
};
