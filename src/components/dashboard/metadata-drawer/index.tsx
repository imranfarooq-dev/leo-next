import classNames from "classnames";
import {
  FunctionComponent,
  PropsWithChildren,
  useEffect,
  useState,
  useMemo,
  useCallback,
} from "react";
import { MetaDataSection } from "@/components/common/metadata-section";
import Image from "next/image";
import VerticalMove from "@/assets/icon/vertical-move.svg";
import { useResizable } from "@/hooks/useResizable";
import { LocalStorageKey } from "@/shared/constants";
import { useDocumentStore } from "@/stores/useDocumentStore";

type Props = {};

// Create a separate component for the metadata content to isolate re-renders
const MetaDataContent: FunctionComponent<
  PropsWithChildren<{ isOpen: boolean }>
> = ({ isOpen }) => {
  // Only subscribe to the specific document being shown
  const documentId = useDocumentStore(
    (state) => state.showDocumentMetadata?.id,
  );

  // Force re-render when documentId changes
  useEffect(() => {
    // This empty effect ensures the component re-renders when documentId changes
  }, [documentId]);

  // Only re-render when the document ID changes
  return useMemo(() => {
    if (!isOpen) return null;
    return <MetaDataSection isDocument={false} />;
  }, [isOpen, documentId]);
};

export const MetaDataDrawer: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);
  const [isOpen, setOpen] = useState<boolean>(false);

  // Only subscribe to the presence of metadata, not the entire object
  const hasMetadata = useDocumentStore((state) => !!state.showDocumentMetadata);

  // Also subscribe to the document ID to force re-render when it changes
  const documentId = useDocumentStore(
    (state) => state.showDocumentMetadata?.id,
  );

  const { resizableRef, dimensions, handleMouseDown } = useResizable({
    horizontalDragDirection: "right",
    size: { minWidth: 363, initialWidth: 398, maxWidth: "38%" },
    panelKey: LocalStorageKey.MetaDataDrawer,
    defaultIsOpen: true,
  });

  // Handle transition state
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

  // Update open state based on metadata presence
  useEffect(() => {
    setIsTransitioning(true);
    setOpen(hasMetadata);
  }, [hasMetadata]);

  // Memoize the resize handle to prevent re-renders
  const memoizedResizeHandle = useMemo(
    () => (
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
    ),
    [handleMouseDown],
  );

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
      {memoizedResizeHandle}
      <MetaDataContent isOpen={isOpen && !isTransitioning} />
    </div>
  );
};
