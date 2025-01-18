import classNames from "classnames";
import { FunctionComponent, PropsWithChildren } from "react";
import { InstructionCard } from "@/components/home/how-it-work-section/InstructionCard";
import { Instructions } from "@/data/landing-page";
import { Instruction } from "@/types/landing-page";

type Props = {};

export const HowItWorkSection: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  return (
    <div
      id={"how-it-work"}
      className={classNames(
        "p-8 lg:px-24 lg:py-20",
        "lg: flex flex-col gap-6 lg:gap-14",
      )}
    >
      <p
        className={classNames(
          "mx-auto font-optima text-3xl font-bold lg:text-5xl",
        )}
      >
        How does it work?
      </p>
      <div
        className={classNames(
          "grid grid-cols-1 gap-5 lg:grid-cols-3 lg:flex-row lg:gap-7",
        )}
      >
        {Instructions.map((instruction: Instruction, index) => (
          <InstructionCard
            key={instruction.title}
            number={(index + 1).toString()}
            title={instruction.title}
            description={instruction.description}
            image={instruction.image}
          />
        ))}
      </div>
    </div>
  );
};
