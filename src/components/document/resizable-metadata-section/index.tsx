import classNames from "classnames";
import {
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  useEffect,
  useState,
} from "react";
import { MetaDataSection } from "@/components/common/metadata-section";
import { useResizable } from "@/hooks/useResizable";
import Image from "next/image";
import VerticalMove from "@/assets/icon/vertical-move.svg";
import ChevronRight from "@/assets/icon/black-chevron-right.svg";
import { Button } from "@/components/ui/Button";
import { ToolTip } from "@/components/ui/tooltip";
import { LocalStorageKey } from "@/shared/constants";

type Props = {
  position?: "left" | "right";
};

export const ResizableMetaDataSection: FunctionComponent<
  PropsWithChildren<Props>
> = ({ position = "right" }) => {
  const [isTransitioning, setIsTransitioning] = useState(false);

  const { resizableRef, dimensions, updateDimensions, handleMouseDown } =
    useResizable({
      horizontalDragDirection: position,
      size: {
        minWidth: 363,
        initialWidth: 398,
        maxWidth: "50%",
      },
      panelKey: LocalStorageKey.DrawerPanel,
      defaultIsOpen: true,
    });

  const toggleOpen = useCallback(() => {
    setIsTransitioning(true);
    updateDimensions({
      ...dimensions,
      isOpen: !dimensions.isOpen,
    });
  }, [dimensions, updateDimensions]);

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    if (isTransitioning) {
      timeoutId = setTimeout(() => {
        setIsTransitioning(false);
      }, 300);
    }
    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [isTransitioning]);

  return (
    <div
      ref={resizableRef}
      style={{
        width: dimensions.isOpen ? `${dimensions.width}px` : 40,
        ...(isTransitioning && { transition: "width 0.3s ease-in-out" }),
      }}
      className={classNames(
        "relative flex h-[calc(100vh-95px)] w-110.5 overflow-hidden border-r bg-white",
      )}
    >
      {dimensions.isOpen && !isTransitioning && (
        <MetaDataSection position={position} />
      )}

      {dimensions.isOpen && !isTransitioning && (
        <div
          className={classNames("w-5 cursor-col-resize")}
          onMouseDown={handleMouseDown}
        >
          <div
            className={classNames("flex h-full items-center justify-center")}
          >
            <Image
              src={VerticalMove}
              alt={"vertical-move-icon"}
              className={classNames("rotate-180")}
              unoptimized={true}
            />
          </div>
        </div>
      )}

      <ToolTip
        label={dimensions.isOpen ? "Collapse" : "Expand"}
        containerClassName={classNames("!flex-none")}
      >
        <Button
          className={classNames(
            "absolute right-2 top-2 cursor-pointer rounded-full border bg-white !p-0",
            { "rotate-180 transition duration-300": dimensions.isOpen },
          )}
          variant={"icon"}
          onClick={toggleOpen}
        >
          <Image src={ChevronRight} alt={"chevron-right"} unoptimized={true} />
        </Button>
      </ToolTip>
    </div>
  );
};
