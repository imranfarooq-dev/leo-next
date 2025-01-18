import React, { FunctionComponent, PropsWithChildren } from "react";
import * as Tooltip from "@radix-ui/react-tooltip";
import classNames from "classnames";

type Props = {
  className?: string;
  containerClassName?: string;
  label: string;
};

export const ToolTip: FunctionComponent<PropsWithChildren<Props>> = ({
  className,
  containerClassName,
  children,
  label,
}) => {
  return (
    <Tooltip.Provider>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <div className={classNames("flex flex-1", containerClassName)}>
            {children}
          </div>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            className={classNames(
              "data-[state=delayed-open]:data-[side=bottom]:animate-slideUpAndFade data-[state=delayed-open]:data-[side=left]:animate-slideRightAndFade data-[state=delayed-open]:data-[side=right]:animate-slideLeftAndFade data-[state=delayed-open]:data-[side=top]:animate-slideDownAndFade z-50 max-w-52 select-none rounded border bg-white px-[15px] py-2.5 text-[15px] leading-none text-primary shadow-[hsl(206_22%_7%_/_35%)_0px_10px_38px_-10px,_hsl(206_22%_7%_/_20%)_0px_10px_20px_-15px] will-change-[transform,opacity]",
              className,
            )}
            sideOffset={5}
          >
            {label}
            <Tooltip.Arrow className="fill-white" />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
};
