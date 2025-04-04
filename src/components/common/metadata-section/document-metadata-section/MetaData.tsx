import classNames from "classnames";
import { formatDateToCustomString } from "@/shared/utils";
import { MetaField } from "@/components/common/metadata-section/document-metadata-section/MetaField";
import {
  FunctionComponent,
  HTMLInputTypeAttribute,
  PropsWithChildren,
  useCallback,
  useMemo,
  useState,
  memo,
  useEffect,
} from "react";
import { Document } from "@/types/dashboard";
import { ListSection } from "@/components/common/metadata-section/document-metadata-section/list-section";
import { useDocumentStore } from "@/stores/useDocumentStore";

type Props = {
  isDocument?: boolean;
};

type DocumentMetaFieldData = {
  title: string;
  value: string | null | undefined;
  placeholder?: string;
  editField?: keyof Document;
  type?: HTMLInputTypeAttribute;
};

const MemoizedMetaField = memo(MetaField);

const MemoizedListSection = memo(ListSection);

const MetaFields: FunctionComponent<{
  fields: DocumentMetaFieldData[];
  isEditable: keyof Document | null;
  handleEditMode: (editField: keyof Document | null) => void;
  documentData: Document | null;
  documentId: string | undefined;
}> = memo(
  ({ fields, isEditable, handleEditMode, documentData, documentId }) => {
    useEffect(() => {
      // This empty effect ensures the component re-renders when documentId changes
    }, [documentId]);

    return (
      <>
        {fields.map((field: DocumentMetaFieldData, index) => (
          <MemoizedMetaField
            key={`${documentId}-${index}`}
            title={field.title}
            value={field.value}
            isEditable={isEditable}
            placeholder={field.placeholder}
            editField={field.editField}
            handleEditMode={handleEditMode}
            type={field.type}
            documentData={documentData}
          />
        ))}
      </>
    );
  },
);

// Add display name to fix the react/display-name error
MetaFields.displayName = "MetaFields";

export const MetaData: FunctionComponent<PropsWithChildren<Props>> = ({
  isDocument = true,
}) => {
  const [isEditable, setEditable] = useState<keyof Document | null>(null);

  // Fix the conditional hook calls by always calling the hooks and using the result conditionally
  const currentDocument = useDocumentStore((state) => state.currentDocument);
  const showDocumentMetadata = useDocumentStore(
    (state) => state.showDocumentMetadata,
  );
  const documentData = isDocument ? currentDocument : showDocumentMetadata;

  const documentId = documentData?.id;

  useEffect(() => {
    setEditable(null);
  }, [documentId]);

  const documentMetaFieldData: DocumentMetaFieldData[] = useMemo(
    () => [
      {
        title: "Document",
        value: documentData?.document_name,
        editField: "document_name",
      },
      {
        title: "Creator",
        value: documentData?.creator_name,
        editField: "creator_name",
      },
      {
        title: "Date",
        value: documentData?.date,
        placeholder: "YYYY-MM-DD",
        editField: "date",
      },
      {
        title: "Type",
        value: documentData?.type,
        editField: "type",
      },
      {
        title: "Archive",
        value: documentData?.archive,
        editField: "archive",
      },
      {
        title: "Collection",
        value: documentData?.collection,
        editField: "collection",
      },
      {
        title: "Box",
        value: documentData?.box,
        editField: "box",
      },
      {
        title: "Folder",
        value: documentData?.folder,
        editField: "folder",
      },
      {
        title: "Identifier",
        value: documentData?.identifier,
        editField: "identifier",
      },
      {
        title: "Rights",
        value: documentData?.rights,
        editField: "rights",
      },
      {
        title: "Date added",
        value: formatDateToCustomString(documentData?.created_at),
      },
      {
        title: "Date modified",
        value: formatDateToCustomString(documentData?.updated_at) ?? "",
      },
    ],
    [documentData],
  );

  const handleEditMode = useCallback(
    (editField: keyof Document | undefined | null) => {
      if (editField === undefined) return;
      setEditable(editField);
    },
    [],
  );

  const memoizedListSection = useMemo(() => {
    return <MemoizedListSection documentData={documentData} />;
  }, [documentData]);

  return (
    <div className={classNames("mb-3 flex flex-col pr-1.5")}>
      {memoizedListSection}
      <MetaFields
        fields={documentMetaFieldData}
        isEditable={isEditable}
        handleEditMode={handleEditMode}
        documentData={documentData}
        documentId={documentId}
      />
    </div>
  );
};
