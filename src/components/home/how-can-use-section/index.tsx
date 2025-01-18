import { FunctionComponent, PropsWithChildren } from "react";
import classNames from "classnames";
import { FeatureCard } from "@/components/home/how-can-use-section/FeatureCard";
import { Usages } from "@/data/landing-page";
import { Usage } from "@/types/landing-page";

type Props = {};

export const HowCanUseSection: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  return (
    <div
      id={"how-can-use"}
      className={classNames("flex flex-col gap-5 px-5 py-8 md:gap-14 md:p-20")}
    >
      <p
        className={classNames(
          "mx-auto text-center font-optima text-3xl font-bold md:text-5xl",
          "mt-8 md:mt-20",
        )}
      >
        How Leo can be used?
      </p>
      <div
        className={classNames("grid grid-cols-1 gap-5 md:gap-8 lg:grid-cols-3")}
      >
        {Usages.map((usage: Usage) => (
          <FeatureCard
            key={usage.title}
            src={usage.src}
            title={usage.title}
            description={usage.description}
          />
        ))}
      </div>
    </div>
  );
};
