import classNames from "classnames";
import { FunctionComponent, PropsWithChildren } from "react";
import { DocumentMetaDataSection } from "@/components/common/metadata-section/document-metadata-section";
import { DocumentImageSection } from "@/components/common/metadata-section/document-image-section";

type Props = {
  position?: "left" | "right";
  isDocument?: boolean;
  className?: string;
};

export const MetaDataSection: FunctionComponent<PropsWithChildren<Props>> = ({
  position = "right",
  isDocument = true,
  className,
}) => {
  return (
    <div
      className={classNames(
        "flex w-full flex-1 flex-col py-5",
        position === "right" ? "pr-6" : "pl-6",
        className,
      )}
    >
      <DocumentMetaDataSection isDocument={isDocument} />
      <DocumentImageSection isDocument={isDocument} />
    </div>
  );
};
