import classNames from "classnames";
import Image from "next/image";
import Equalizer from "@/assets/icon/equalizer.svg";
import BlackCross from "@/assets/icon/black-cross.svg";
import VerticalMove from "@/assets/icon/vertical-move.svg";
import { useDocumentContext } from "@/contexts/useDocumentContext";
import { useResizable } from "@/hooks/useResizable";
import { MetaData } from "@/components/common/metadata-section/document-metadata-section/MetaData";
import { ImageMetaDataSection } from "@/components/common/metadata-section/document-metadata-section/ImageMetaDataSection";
import { FunctionComponent, PropsWithChildren, useCallback } from "react";
import { DocumentAction } from "@/contexts/actions";
import { LocalStorageKey } from "@/shared/constants";

type Props = {
  isDocument: boolean;
};

export const DocumentMetaDataSection: FunctionComponent<
  PropsWithChildren<Props>
> = ({ isDocument }) => {
  const { dispatch } = useDocumentContext();
  const { resizableRef, dimensions, handleMouseDown } = useResizable({
    size: { minHeight: 32, maxHeight: "80%", initialHeight: 300 },
    panelKey: LocalStorageKey.DocumentMetaData,
    defaultIsOpen: true,
  });

  const closeDrawer = useCallback(() => {
    dispatch({ type: DocumentAction.SetShowDocumentMetadata, payload: null });
  }, [dispatch]);

  return (
    <div
      className={classNames("flex flex-col justify-between")}
      style={{ height: `${dimensions.height}px` }}
      ref={resizableRef}
    >
      {/*Header*/}
      <div className={classNames("mb-3 flex justify-between")}>
        <div className={classNames("flex items-center gap-2")}>
          <Image
            src={Equalizer}
            alt={"equalizer-icon"}
            width={20}
            height={20}
            unoptimized={true}
          />
          <p className={classNames("text-sm font-normal")}>Metadata</p>
        </div>
        {!isDocument && (
          <Image
            onClick={closeDrawer}
            src={BlackCross}
            alt={"black-cross-icon"}
            className={classNames("cursor-pointer")}
            unoptimized={true}
          />
        )}
      </div>
      <div
        style={{
          height: dimensions.height ? `${dimensions.height}px` : "50%",
        }}
        className={classNames("flex flex-col overflow-hidden overflow-y-auto")}
      >
        <MetaData />
        <ImageMetaDataSection />
      </div>
      {/*Vertical Resizable Button*/}
      <div
        className={classNames("cursor-row-resize")}
        onMouseDown={handleMouseDown}
      >
        <div className={classNames("flex justify-center")}>
          <Image
            src={VerticalMove}
            alt={"vertical-move-icon"}
            className={classNames("-rotate-90")}
            unoptimized={true}
          />
        </div>
      </div>
    </div>
  );
};
