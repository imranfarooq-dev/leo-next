import { FunctionComponent, PropsWithChildren } from "react";
import classNames from "classnames";
import Image from "next/image";
import ChevronDown from "@/assets/icon/chevron-down.svg";

type Props = {
  title: string;
  id: string;
  isActive: boolean;
  handleToggleAccordion: (value: string) => void;
};

export const Accordion: FunctionComponent<PropsWithChildren<Props>> = ({
  children,
  title,
  id,
  isActive,
  handleToggleAccordion,
}) => {
  return (
    <div className={classNames("relative rounded-xl bg-light-foreground")}>
      <h2>
        <button
          className={classNames(
            "flex w-full items-center justify-between p-5 px-6 text-left font-bold md:p-6 md:text-lg",
          )}
          onClick={() => handleToggleAccordion(id)}
        >
          <span>{title}</span>
          <Image
            src={ChevronDown}
            alt={"chevron-down"}
            height={32}
            width={32}
            className={classNames(
              "origin-center transform fill-gray-400 transition duration-200 ease-out",
              { "!rotate-180": isActive },
            )}
            unoptimized={true}
          />
        </button>
      </h2>
      <div
        className={classNames(
          "grid overflow-hidden text-muted-secondary transition-all duration-300 ease-in-out",
          {
            "grid-rows-[1fr] opacity-100": isActive,
            "grid-rows-[0fr] opacity-0": !isActive,
          },
        )}
      >
        <div className="overflow-hidden">
          <p className="p-5 pt-0 md:p-6 md:pt-0">{children}</p>
        </div>
      </div>
    </div>
  );
};
