import { FunctionComponent, PropsWithChildren } from "react";
import classNames from "classnames";
import Image from "next/image";

type Props = {
  src: string;
  title: string;
  description: string;
};

export const FeatureCard: FunctionComponent<PropsWithChildren<Props>> = ({
  src,
  title,
  description,
}) => {
  return (
    <div
      className={classNames(
        "flex flex-col gap-6 p-5 md:gap-7 md:p-6",
        "rounded-xl border",
      )}
    >
      <div className={classNames("w-fit rounded-full bg-light-foreground p-3")}>
        <Image
          src={src}
          alt={title}
          className={classNames("size-7 md:size-9")}
        />
      </div>
      <div className={classNames("flex flex-col gap-2 md:gap-3")}>
        <p className={classNames("text-xl md:text-2xl")}>{title}</p>
        <p className={classNames("text-muted")}>{description}</p>
      </div>
    </div>
  );
};
