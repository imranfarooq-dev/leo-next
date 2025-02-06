import {
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  useState,
  MouseEvent,
  useMemo,
} from "react";
import Image from "next/image";
import { useAuth } from "@clerk/nextjs";
import classNames from "classnames";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { ConfirmationModal } from "@/components/common/modal/confirmation-modal";
import { Button } from "@/components/ui/Button";
import { useDocumentContext } from "@/contexts/useDocumentContext";
import { DocumentAction } from "@/contexts/actions";
import { deleteDocument } from "@/services/document-service";
import { Document } from "@/types/dashboard";
import More from "@/assets/icon/more.svg";
import AlertFile from "@/assets/icon/alert-file.svg";
import Trash from "@/assets/icon/trash.svg";
import { updateDocumentLists } from "@/services/lists-documents-service";
import { useListStore } from "@/stores/useListStore";

type Props = {
  data: Document;
};

export const TableActionButton: FunctionComponent<PropsWithChildren<Props>> = ({
  data,
}) => {
  const [openDeleteDocumentModal, setDeleteDocumentModal] =
    useState<boolean>(false);
  const [openRemoveDocumentModal, setRemoveDocumentModal] =
    useState<boolean>(false);

  const { getToken } = useAuth();
  const {
    state: { documents },
    dispatch,
  } = useDocumentContext();
  const { selectedList } = useListStore();

  const toggleDeleteConfirmationModal = useCallback(
    (event?: MouseEvent<HTMLButtonElement | HTMLDivElement>) => {
      if (event) {
        event.stopPropagation();
      }
      setDeleteDocumentModal((prev) => !prev);
    },
    [],
  );

  const toggleRemoveDocumentModal = useCallback(
    (event?: MouseEvent<HTMLButtonElement | HTMLDivElement>) => {
      if (event) {
        event.stopPropagation();
      }
      setRemoveDocumentModal((prev) => !prev);
    },
    [],
  );

  const handleDeleteDocument = useCallback(
    async (event: MouseEvent<HTMLButtonElement>) => {
      event.stopPropagation();

      try {
        const token = await getToken();

        if (!token) return;

        const deletedDocument = await deleteDocument(token, data.id);
        if (!deletedDocument) {
          return;
        }

        const updatedDocuments = documents.filter(
          ({ id }) => id !== deletedDocument.id,
        );

        dispatch({
          type: DocumentAction.SetDocument,
          payload: updatedDocuments,
        });
      } catch (error) {
        console.error(error);
      } finally {
        toggleDeleteConfirmationModal();
      }
    },
    [data.id, dispatch, documents, getToken, toggleDeleteConfirmationModal],
  );

  const handleRemoveDocument = useCallback(async () => {
    try {
      const token = await getToken();
      if (!token || !selectedList) return;

      const removedDocument = await updateDocumentLists(
        {
          document_id: data.id,
          add_list_ids: [],
          remove_list_ids: [selectedList?.id],
        },
        token,
      );

      if (!removedDocument?.documentRemoved.length) return;

      const updatedDocuments = documents.filter(({ id }) => id !== data.id);

      dispatch({
        type: DocumentAction.SetDocument,
        payload: updatedDocuments,
      });
    } catch (error) {
      console.error(error);
    } finally {
      toggleRemoveDocumentModal();
    }
  }, [
    data.id,
    dispatch,
    documents,
    getToken,
    selectedList,
    toggleRemoveDocumentModal,
  ]);

  const menuItems = useMemo(
    () => [
      {
        id: "transcribe",
        label: "Remove from list",
        icon: AlertFile,
        alt: "transcribe-icon",
        disabled: !selectedList,
        onClick: toggleRemoveDocumentModal,
      },
      {
        id: "delete",
        label: "Delete this item",
        icon: Trash,
        alt: "trash-icon",
        onClick: toggleDeleteConfirmationModal,
      },
    ],
    [selectedList, toggleDeleteConfirmationModal, toggleRemoveDocumentModal],
  );

  return (
    <>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <button
            onClick={(event) => event.stopPropagation()}
            className={classNames(
              "rounded-lg p-3 px-1 py-1 font-semibold hover:bg-light-tertiary focus:outline-none",
            )}
          >
            <Image src={More} alt={"more-icon"} unoptimized={true} />
          </button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            className="w-52 rounded-lg bg-white p-1 shadow-lg focus:outline-none"
            sideOffset={2}
            align={"end"}
          >
            {menuItems.map((item) => (
              <DropdownMenu.Item
                key={item.id}
                className="flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-error hover:bg-light-foreground focus:outline-none"
                onClick={item.onClick}
              >
                <Button
                  disabled={item.disabled ?? false}
                  variant={"text"}
                  className={classNames(
                    "flex items-center gap-2 !p-0 disabled:text-muted",
                  )}
                >
                  <Image
                    src={item.icon}
                    alt={item.alt}
                    height={20}
                    width={20}
                    unoptimized={true}
                  />
                  <p className={classNames("text-sm font-medium")}>
                    {item.label}
                  </p>
                </Button>
              </DropdownMenu.Item>
            ))}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
      <ConfirmationModal
        isOpen={openDeleteDocumentModal}
        heading={"Are you sure you want to delete this item?"}
        description={
          "The item and all images contained within this item will also be deleted. This cannot be undone."
        }
        primaryButton={{ label: "Delete", onClick: handleDeleteDocument }}
        secondaryButton={{
          label: "Cancel",
          onClick: toggleDeleteConfirmationModal,
        }}
        handleClose={toggleDeleteConfirmationModal}
      />
      <ConfirmationModal
        isOpen={openRemoveDocumentModal}
        heading={"Are you sure you want to remove this item from list?"}
        description={
          "The item will be removed from this selected list. This cannot be undone."
        }
        primaryButton={{ label: "Delete", onClick: handleRemoveDocument }}
        secondaryButton={{
          label: "Cancel",
          onClick: toggleRemoveDocumentModal,
        }}
        handleClose={toggleRemoveDocumentModal}
      />
    </>
  );
};
