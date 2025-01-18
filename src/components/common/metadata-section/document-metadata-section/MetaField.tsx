import classNames from "classnames";
import {
  ChangeEvent,
  KeyboardEvent,
  FunctionComponent,
  HTMLInputTypeAttribute,
  PropsWithChildren,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useAuth } from "@clerk/nextjs";
import { updateDocument } from "@/services/document-service";
import { useDocumentContext } from "@/contexts/useDocumentContext";
import { Document } from "@/types/dashboard";
import { DocumentAction } from "@/contexts/actions";
import { Input } from "@/components/ui/Input";
import { ToolTip } from "@/components/ui/tooltip";

type Props = {
  title: string;
  placeholder?: string;
  isEditable?: keyof Document | null;
  editField?: keyof Document | undefined;
  value: string | null | undefined;
  handleEditMode: (editField: keyof Document | null) => void;
  type?: HTMLInputTypeAttribute;
};

export const MetaField: FunctionComponent<PropsWithChildren<Props>> = ({
  title,
  value,
  placeholder,
  isEditable,
  handleEditMode,
  editField,
  type,
}) => {
  const [editValue, setEditValue] = useState<string>("");

  const inputRef = useRef<HTMLInputElement>(null);
  const { getToken } = useAuth();
  const {
    state: { showDocumentMetadata, documents },
    dispatch,
  } = useDocumentContext();

  const handleUpdateMeta = useCallback(async () => {
    if (!editField || !showDocumentMetadata) {
      return;
    }

    if (
      showDocumentMetadata[editField] === editValue ||
      (showDocumentMetadata[editField] === null && !editValue)
    ) {
      handleEditMode(null);
      return;
    }

    const body = {
      [editField]: editValue,
    } as Record<keyof Document, string | number>;

    try {
      const token = await getToken();

      if (!token) {
        handleEditMode(null);
        return;
      }

      const updatedDocument = await updateDocument(
        token,
        showDocumentMetadata.id,
        body,
      );

      if (!updatedDocument) {
        handleEditMode(null);
        dispatch({
          type: DocumentAction.SetShowDocumentMetadata,
          payload: null,
        });
      }

      const tempDocument: Document = {
        ...updatedDocument,
        images: showDocumentMetadata.images,
      };

      const tempDocuments = documents.map((document) => {
        if (document.id === tempDocument.id) {
          return tempDocument;
        }
        return document;
      });

      dispatch({
        type: DocumentAction.SetShowDocumentMetadata,
        payload: tempDocument,
      });

      dispatch({
        type: DocumentAction.SetDocument,
        payload: tempDocuments,
      });

      handleEditMode(null);
    } catch (error) {
      console.error("Failed to update document:", error);
    }
  }, [
    dispatch,
    documents,
    editValue,
    getToken,
    editField,
    showDocumentMetadata,
    handleEditMode,
  ]);

  const handleUpdateValue = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      setEditValue(event.target.value);

      if (type === "date") {
        await handleUpdateMeta();
      }
    },
    [handleUpdateMeta, type],
  );

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key === "Enter" || event.key === "Escape") {
        event.preventDefault();
        inputRef.current?.blur();
      }
    },
    [],
  );

  useEffect(() => {
    if (value) {
      setEditValue(value);
    }
  }, [value]);

  return (
    <div className={classNames("flex flex-1 flex-row items-center gap-3 py-1")}>
      <p className={classNames("min-w-30 text-sm font-normal text-muted")}>
        {title}
      </p>
      <ToolTip label={editValue}>
        <Input
          ref={inputRef}
          containerStyle={classNames("flex-1")}
          inputStyle={classNames(" transition border-transparent truncate", {
            "hover:border-light-tertiary focus:border-light": editField,
            "focus:outline-none": !isEditable,
          })}
          onFocus={() => handleEditMode(editField as keyof Document)}
          placeholder={placeholder}
          value={editValue}
          onBlur={handleUpdateMeta}
          onChange={handleUpdateValue}
          onKeyDown={handleKeyDown}
          readonly={!isEditable}
          type={type}
        />
      </ToolTip>
    </div>
  );
};
