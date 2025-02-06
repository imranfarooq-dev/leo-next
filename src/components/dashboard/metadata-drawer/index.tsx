import classNames from "classnames";
import {
  FunctionComponent,
  PropsWithChildren,
  useEffect,
  useState,
} from "react";
import { MetaDataSection } from "@/components/common/metadata-section";
import Image from "next/image";
import VerticalMove from "@/assets/icon/vertical-move.svg";
import { useResizable } from "@/hooks/useResizable";
import { useDocumentContext } from "@/contexts/useDocumentContext";
import { LocalStorageKey } from "@/shared/constants";

type Props = {};

export const MetaDataDrawer: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);
  const [isOpen, setOpen] = useState<boolean>(false);
  const {
    state: { showDocumentMetadata },
  } = useDocumentContext();
  const { resizableRef, dimensions, handleMouseDown } = useResizable({
    horizontalDragDirection: "right",
    size: { minWidth: 363, initialWidth: 398, maxWidth: "38%" },
    panelKey: LocalStorageKey.MetaDataDrawer,
    defaultIsOpen: true,
  });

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

  useEffect(() => {
    setIsTransitioning(true);
    setOpen(!!showDocumentMetadata);
  }, [showDocumentMetadata]);

  return (
    <div
      ref={resizableRef}
      style={{
        width: isOpen ? `${dimensions.width}px` : "0px",
        ...(isTransitioning && { transition: "width 0.3s ease-in-out" }),
      }}
      className={classNames(
        "relative flex h-[calc(100vh-95px)] w-110.5 border-l bg-white transition-transform",
      )}
    >
      <div
        className={classNames("w-6 cursor-col-resize")}
        onMouseDown={handleMouseDown}
      >
        <div className={classNames("flex h-full items-center justify-center")}>
          <Image
            src={VerticalMove}
            alt={"vertical-move-icon"}
            className={classNames("rotate-180")}
            unoptimized={true}
          />
        </div>
      </div>
      {isOpen && !isTransitioning && <MetaDataSection isDocument={false} />}
    </div>
  );
};
