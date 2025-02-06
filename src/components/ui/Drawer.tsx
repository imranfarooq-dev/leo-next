import { FunctionComponent, PropsWithChildren } from "react";
import classNames from "classnames";
import Image from "next/image";
import VerticalMove from "@/assets/icon/vertical-move.svg";
import { useResizable } from "@/hooks/useResizable";

type Props = {
  isOpen: boolean;
  position?: "left" | "right";
  className?: string;
  isResizable?: boolean;
  size?: {
    minWidth?: number | string;
    minHeight?: number | string;
    maxWidth?: number | string;
    maxHeight?: number | string;
    initialWidth?: number;
    initialHeight?: number;
  };
};

export const Drawer: FunctionComponent<PropsWithChildren<Props>> = ({
  isOpen,
  position = "right",
  isResizable = false,
  size,
  className,
  children,
}) => {
  const { resizableRef, dimensions, handleMouseDown } = useResizable({
    horizontalDragDirection: position,
    size: {
      minWidth: size?.minWidth,
      minHeight: size?.minHeight,
      maxWidth: size?.maxWidth,
      maxHeight: size?.maxHeight,
      initialHeight: size?.initialHeight,
      initialWidth: size?.initialWidth,
    },
  });

  return (
    <div
      ref={resizableRef}
      style={{ width: `${dimensions.width}px` }}
      className={classNames(
        "fixed top-0 z-10 flex transition-transform",
        {
          "right-0": position === "right",
          "left-0": position === "left",
          "--translate-x-full": isOpen,
          "translate-x-full": !isOpen && position === "right",
          "-translate-x-full": !isOpen && position === "left",
        },
        className,
      )}
    >
      {isResizable && (
        <div
          className={classNames(
            "flex w-6 flex-col items-center justify-center",
            { "order-last": position === "left" },
          )}
        >
          <Image
            src={VerticalMove}
            alt={"vertical-move-icon"}
            className="cursor-col-resize"
            onMouseDown={handleMouseDown}
            unoptimized={true}
          />
        </div>
      )}
      {children}
    </div>
  );
};
