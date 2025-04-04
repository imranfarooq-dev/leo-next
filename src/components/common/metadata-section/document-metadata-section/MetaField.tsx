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
import { updateDocument } from "@/services/document-service";
import { Document } from "@/types/dashboard";
import { Input } from "@/components/ui/Input";
import { ToolTip } from "@/components/ui/tooltip";
import { useDocumentStore } from "@/stores/useDocumentStore";

type Props = {
  title: string;
  placeholder?: string;
  isEditable?: keyof Document | null;
  editField?: keyof Document | undefined;
  value: string | null | undefined;
  handleEditMode: (editField: keyof Document | null) => void;
  type?: HTMLInputTypeAttribute;
  documentData: Document | null;
};

export const MetaField: FunctionComponent<PropsWithChildren<Props>> = ({
  title,
  value,
  placeholder,
  isEditable,
  handleEditMode,
  editField,
  type,
  documentData,
}) => {
  const [editValue, setEditValue] = useState<string>(value || "");
  const [isLocalEditing, setIsLocalEditing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const updateTimeoutRef = useRef<NodeJS.Timeout>();
  const isUnmountingRef = useRef(false);
  const { updateDocumentMetadata } = useDocumentStore();

  // Update editValue when value prop changes
  useEffect(() => {
    if (!isUnmountingRef.current) {
      setEditValue(value || "");
    }
  }, [value]);

  const handleUpdateMeta = useCallback(async () => {
    if (!editField || !documentData || isUnmountingRef.current) {
      return;
    }

    if (
      documentData[editField] === editValue ||
      (documentData[editField] === null && !editValue)
    ) {
      setIsLocalEditing(false);
      handleEditMode(null);
      return;
    }

    const body = {
      [editField]: editValue,
    } as Record<keyof Document, string>;

    try {
      await updateDocument(documentData.id, body);
      if (!isUnmountingRef.current) {
        updateDocumentMetadata(documentData.id, {
          [editField]: editValue,
        });
        setIsLocalEditing(false);
        handleEditMode(null);
      }
    } catch (error) {
      if (!isUnmountingRef.current) {
        setIsLocalEditing(false);
        handleEditMode(null);
      }
      console.error("Failed to update document:", error);
    }
  }, [
    editValue,
    editField,
    documentData,
    handleEditMode,
    updateDocumentMetadata,
  ]);

  const handleUpdateValue = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setEditValue(event.target.value);
    },
    [],
  );

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key === "Enter") {
        event.preventDefault();
        if (updateTimeoutRef.current) {
          clearTimeout(updateTimeoutRef.current);
        }
        handleUpdateMeta();
      } else if (event.key === "Escape") {
        event.preventDefault();
        if (updateTimeoutRef.current) {
          clearTimeout(updateTimeoutRef.current);
        }
        setEditValue(value || "");
        setIsLocalEditing(false);
        handleEditMode(null);
      }
    },
    [handleUpdateMeta, value, handleEditMode],
  );

  const handleBlur = useCallback(() => {
    if (updateTimeoutRef.current) {
      clearTimeout(updateTimeoutRef.current);
    }
    updateTimeoutRef.current = setTimeout(() => {
      handleUpdateMeta();
    }, 300);
  }, [handleUpdateMeta]);

  const handleFocus = useCallback(() => {
    setIsLocalEditing(true);
    handleEditMode(editField as keyof Document);
  }, [editField, handleEditMode]);

  // Cleanup function to save pending changes when component unmounts
  useEffect(() => {
    return () => {
      isUnmountingRef.current = true;

      // Clear any pending timeout
      if (updateTimeoutRef.current) {
        clearTimeout(updateTimeoutRef.current);
      }

      // If there are unsaved changes, save them immediately
      if (editField && documentData && documentData[editField] !== editValue) {
        const body = {
          [editField]: editValue,
        } as Record<keyof Document, string>;

        // Fire and forget - we don't need to wait for the response
        updateDocument(documentData.id, body)
          .then(() => {
            // Update the store directly without state changes
            updateDocumentMetadata(documentData.id, {
              [editField]: editValue,
            });
          })
          .catch((error) => {
            console.error("Failed to save pending changes:", error);
          });
      }
    };
  }, [editField, documentData, editValue, updateDocumentMetadata]);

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
            "focus:outline-none": !isLocalEditing,
          })}
          onFocus={handleFocus}
          placeholder={placeholder}
          value={editValue}
          onBlur={handleBlur}
          onChange={handleUpdateValue}
          onKeyDown={handleKeyDown}
          readonly={!isLocalEditing}
          type={type}
        />
      </ToolTip>
    </div>
  );
};
