import classNames from "classnames";
import { formatDateToCustomString } from "@/shared/utils";
import { MetaField } from "@/components/common/metadata-section/document-metadata-section/MetaField";
import { useDocumentContext } from "@/contexts/useDocumentContext";
import {
  FunctionComponent,
  HTMLInputTypeAttribute,
  PropsWithChildren,
  useCallback,
  useMemo,
  useState,
} from "react";
import { Document } from "@/types/dashboard";
import { ListSection } from "@/components/common/metadata-section/document-metadata-section/list-section";

type Props = {};

type DocumentMetaFieldData = {
  title: string;
  value: string | null | undefined;
  placeholder?: string;
  editField?: keyof Document;
  type?: HTMLInputTypeAttribute;
};

export const MetaData: FunctionComponent<PropsWithChildren<Props>> = () => {
  const [isEditable, setEditable] = useState<keyof Document | null>(null);
  const {
    state: { showDocumentMetadata },
  } = useDocumentContext();

  const documentMetaFieldData: DocumentMetaFieldData[] = useMemo(
    () => [
      {
        title: "Document",
        value: showDocumentMetadata?.document_name,
        editField: "document_name",
      },
      {
        title: "Creator",
        value: showDocumentMetadata?.creator_name,
        editField: "creator_name",
      },
      {
        title: "Date",
        value: showDocumentMetadata?.date,
        placeholder: "YYYY-MM-DD",
        editField: "date",
      },
      {
        title: "Type",
        value: showDocumentMetadata?.type,
        editField: "type",
      },
      {
        title: "Archive",
        value: showDocumentMetadata?.archive,
        editField: "archive",
      },
      {
        title: "Collection",
        value: showDocumentMetadata?.collection,
        editField: "collection",
      },
      {
        title: "Box",
        value: showDocumentMetadata?.box,
        editField: "box",
      },
      {
        title: "Folder",
        value: showDocumentMetadata?.folder,
        editField: "folder",
      },
      {
        title: "Identifier",
        value: showDocumentMetadata?.identifier,
        editField: "identifier",
      },
      {
        title: "Rights",
        value: showDocumentMetadata?.rights,
        editField: "rights",
      },
      {
        title: "Date Added",
        value: formatDateToCustomString(showDocumentMetadata?.created_at),
      },
      {
        title: "Date Modified",
        value: formatDateToCustomString(showDocumentMetadata?.updated_at) ?? "",
      },
    ],
    [showDocumentMetadata],
  );

  const handleEditMode = useCallback(
    (editField: keyof Document | undefined | null) => {
      if (editField === undefined) return;

      setEditable(editField);
    },
    [],
  );

  return (
    <div className={classNames("mb-3 flex flex-col pr-1.5")}>
      <ListSection />
      {documentMetaFieldData.map((field: DocumentMetaFieldData, index) => (
        <MetaField
          key={index}
          title={field.title}
          value={field.value}
          isEditable={isEditable}
          placeholder={field.placeholder}
          editField={field.editField}
          handleEditMode={handleEditMode}
          type={field.type}
        />
      ))}
    </div>
  );
};
