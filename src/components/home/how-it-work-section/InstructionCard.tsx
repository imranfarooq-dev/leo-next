import classNames from "classnames";
import { FunctionComponent, PropsWithChildren } from "react";
import Image, { StaticImageData } from "next/image";

type Props = {
  number: string;
  title: string;
  description: string;
  image: StaticImageData;
};

export const InstructionCard: FunctionComponent<PropsWithChildren<Props>> = ({
  number,
  title,
  description,
  image,
}) => {
  return (
    <div
      className={classNames(
        "w-full",
        "flex flex-col gap-6 rounded-xl border md:gap-7 ",
        "p-5 md:p-6",
      )}
    >
      {/*number component*/}
      <div
        className={classNames(
          "flex size-10 flex-col items-center justify-center rounded-full bg-primary p-2 md:size-14",
          "font-optima text-2xl font-bold text-white md:text-3xl",
        )}
      >
        <p>{number}</p>
      </div>
      {/*text component*/}
      <div className={classNames("flex flex-1 flex-col gap-2")}>
        <p className={classNames("text-xl font-bold md:text-2xl")}>{title}</p>
        <p className={classNames("text-muted")}>{description}</p>
      </div>
      {/*block component*/}
      <Image
        src={image}
        alt={title}
        className={classNames(
          "w-full rounded-xl border border-light-secondary",
        )}
      />
    </div>
  );
};
