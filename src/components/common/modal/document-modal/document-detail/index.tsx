import {
  FormEvent,
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  useMemo,
  useState,
} from "react";
import classNames from "classnames";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Input } from "@/components/ui/Input";
import { useDocumentContext } from "@/contexts/useDocumentContext";
import { DocumentAction } from "@/contexts/actions";
import { DocumentDetail, Document } from "@/types/dashboard";
import { ListSection } from "@/components/common/modal/document-modal/document-detail/list-section";
import { Button } from "@/components/ui/Button";
import AdditionalMetadata from "./add-additional-metadata";
import Image from "next/image";
import Add from "@/assets/icon/add.svg";
import Trash from "@/assets/icon/trash.svg";
import { AdditionalDocumentDetail } from "@/types/dashboard/document";

type Props = {};

export type InputField = {
  name: keyof Document;
  label: string;
  type?: string;
  placeholder: string;
  defaultValue: string;
};

export const DocumentDetailBody: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  const {
    state: { addDocument },
    dispatch,
  } = useDocumentContext();

  const [additionalFields, setAdditionalFields] = useState<InputField[]>([]);
  const [isDropdownOpen, setDropdownOpen] = useState<boolean>(false);

  const inputFields: InputField[] = useMemo(
    () => [
      {
        name: "document_name",
        label: "Title*",
        placeholder: "Enter title",
        defaultValue: addDocument.documentDetail?.document_name,
      },
      {
        name: "creator_name",
        label: "Creator",
        placeholder: "Enter creator",
        defaultValue: addDocument.documentDetail?.creator_name,
      },
      {
        name: "date",
        label: "Date of creation",
        type: "text",
        placeholder: "Enter date of creation (YYYY-MM-DD)",
        defaultValue: addDocument.documentDetail?.date,
      },
      {
        name: "rights",
        label: "Rights",
        placeholder: "Enter rights",
        defaultValue: addDocument.documentDetail?.rights,
      },
    ],
    [addDocument.documentDetail],
  );

  const additionalInputFields: InputField[] = useMemo(
    () => [
      {
        name: "archive",
        label: "Archive",
        placeholder: "Enter archive",
        defaultValue: addDocument.additionalDocumentDetail.archive,
      },
      {
        name: "collection",
        label: "Collection",
        placeholder: "Enter collection",
        defaultValue: addDocument.additionalDocumentDetail.collection,
      },
      {
        name: "box",
        label: "Box",
        placeholder: "Enter box",
        defaultValue: addDocument.additionalDocumentDetail.box,
      },
      {
        name: "folder",
        label: "Folder",
        placeholder: "Enter folder",
        defaultValue: addDocument.additionalDocumentDetail.folder,
      },
      {
        name: "identifier",
        label: "Identifier",
        placeholder: "Enter identifier",
        defaultValue: addDocument.additionalDocumentDetail.identifier,
      },
    ],
    [addDocument.additionalDocumentDetail],
  );

  const availableFields = useMemo(
    () =>
      additionalInputFields.filter(
        (field) =>
          !additionalFields.some(
            (addedField) => addedField.name === field.name,
          ),
      ),
    [additionalFields, additionalInputFields],
  );

  const showAddField = useMemo(
    () => !!availableFields.length,
    [availableFields.length],
  );

  const handleDocumentDetailForm = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const formData = new FormData(event.currentTarget);
      const formEntries: DocumentDetail = Object.fromEntries(
        formData.entries(),
      ) as DocumentDetail;

      dispatch({
        type: DocumentAction.SetAddDocument,
        payload: { ...addDocument, documentDetail: formEntries },
      });
    },
    [addDocument, dispatch],
  );

  const handleAdditionalDocumentDetailForm = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const formData = new FormData(event.currentTarget);
      const formEntries: AdditionalDocumentDetail = Object.fromEntries(
        formData.entries(),
      ) as AdditionalDocumentDetail;

      dispatch({
        type: DocumentAction.SetAddDocument,
        payload: { ...addDocument, additionalDocumentDetail: formEntries },
      });
    },
    [addDocument, dispatch],
  );

  const handleAddFields = (field: InputField) => {
    setAdditionalFields((prevFields) => [...prevFields, field]);
  };

  const handleRemoveField = (field: InputField) => {
    setAdditionalFields((prevFields) =>
      prevFields.filter((item) => item.name !== field.name),
    );
  };

  const toggleDropdown = useCallback(() => {
    setDropdownOpen((prev) => !prev);
  }, []);

  return (
    <div>
      <div
        className={classNames(
          "flex max-h-[600px] flex-col gap-5 overflow-y-auto",
        )}
      >
        <div className={classNames("flex flex-col gap-5")}>
          <p className={classNames("text-left text-2xl font-bold")}>
            Add general information
          </p>
          <form
            className={classNames("flex flex-col gap-5")}
            onChange={handleDocumentDetailForm}
          >
            {inputFields.map((field) => (
              <Input
                key={field.name}
                name={field.name}
                label={field.label}
                placeholder={field.placeholder}
                defaultValue={field.defaultValue}
                type={field.type}
                inputStyle={classNames("!py-2.5 !px-3")}
              />
            ))}
          </form>
        </div>
        <div className={classNames("flex flex-col gap-1.5")}>
          <label
            className={classNames(
              "text-left text-xs font-normal text-muted-secondary",
            )}
          >
            List
          </label>
          <ListSection />
        </div>
        <div className={classNames("flex flex-col gap-5")}>
          <p className={classNames("text-left text-2xl font-bold")}>
            Additional fields
          </p>
          {!!additionalFields.length && (
            <form
              className={classNames("flex flex-col gap-5")}
              onChange={handleAdditionalDocumentDetailForm}
            >
              {additionalFields.map((field: InputField) => (
                <div key={field.name} className="flex items-end gap-2">
                  <Input
                    name={field.name}
                    label={field.label}
                    placeholder={field.placeholder}
                    type="text"
                    containerStyle={classNames("flex-1")}
                    inputStyle={classNames("!py-2.5 !px-3 flex-1 w-360")}
                  />
                  <Button
                    variant={"icon"}
                    className={classNames("mb-2.5")}
                    onClick={() => handleRemoveField(field)}
                  >
                    <Image
                      src={Trash}
                      alt="remove-icon"
                      height={20}
                      width={20}
                      unoptimized={true}
                    />
                  </Button>
                </div>
              ))}
            </form>
          )}
        </div>
      </div>
      {showAddField && (
        <DropdownMenu.Root open={isDropdownOpen} onOpenChange={toggleDropdown}>
          <DropdownMenu.Trigger asChild>
            <button
              className={classNames(
                "mt-5 flex items-center gap-2 overflow-hidden p-0 text-sm font-semibold leading-5 text-primary",
              )}
            >
              <Image
                src={Add}
                alt="Add"
                height={16}
                width={16}
                unoptimized={true}
              />
              Add field
            </button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content
              align={"center"}
              className={classNames(
                "z-10 rounded-lg border-secondary shadow-xl",
              )}
            >
              <AdditionalMetadata
                availableFields={availableFields}
                handleAddFields={handleAddFields}
                toggleDropdown={toggleDropdown}
              />
              <DropdownMenu.Arrow />
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      )}
    </div>
  );
};
