import { FunctionComponent, PropsWithChildren } from "react";
import classNames from "classnames";
import Image, { StaticImageData } from "next/image";
import * as HoverCard from "@radix-ui/react-hover-card";

type Props = {
  icon: StaticImageData;
};

export const Popover: FunctionComponent<PropsWithChildren<Props>> = ({
  icon,
  children,
}) => {
  return (
    <HoverCard.Root>
      <HoverCard.Trigger asChild>
        <Image
          src={icon}
          alt={"popover-icon"}
          width={20}
          height={20}
          className={classNames("cursor-pointer")}
          unoptimized={true}
        />
      </HoverCard.Trigger>
      <HoverCard.Portal>
        <HoverCard.Content
          sideOffset={5}
          className={classNames(" z-50 w-64 rounded-md bg-white p-4 shadow-lg")}
        >
          {children}
        </HoverCard.Content>
      </HoverCard.Portal>
    </HoverCard.Root>
  );
};
