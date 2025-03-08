import classNames from "classnames";
import Image from "next/image";
import ImageIcon from "@/assets/icon/image.svg";
import BlackAdd from "@/assets/icon/black-add.svg";
import React, {
  FunctionComponent,
  useCallback,
  useState,
  MouseEvent,
} from "react";
import { useAuth } from "@clerk/nextjs";
import { Button } from "@/components/ui/Button";
import { ConfirmationModal } from "@/components/common/modal/confirmation-modal";
import { deleteImage as deleteImageService } from "@/services/image-service";
import { SortableImageList } from "@/components/common/metadata-section/document-image-section/SortableImageList";
import { useDocumentStore } from "@/stores/useDocumentStore";

type Props = {
  isDocument: boolean;
};

export const DocumentImageSection: FunctionComponent<Props> = ({
  isDocument,
}) => {
  const [isConfirmationModalOpen, setConfirmationModalOpen] = useState<
    string | null
  >(null);
  const { getToken } = useAuth();
  const {
    setAddImageDocument,
    setShowAddImageDocumentModal,
    showDocumentMetadata,
    addImageDocument,
    deleteImage,
    currentDocument,
  } = useDocumentStore();

  const documentData = isDocument ? currentDocument : showDocumentMetadata;

  const openAddImageModal = useCallback(() => {
    if (!addImageDocument) return;
    if (!documentData) return;

    setAddImageDocument({
      ...addImageDocument,
      selectedDocument: documentData,
    });
    setShowAddImageDocumentModal(true);
  }, [
    setAddImageDocument,
    setShowAddImageDocumentModal,
    documentData,
    addImageDocument,
  ]);

  const openConfirmationModal = useCallback(
    (event: MouseEvent<HTMLButtonElement | HTMLDivElement>, id: string) => {
      event.stopPropagation();
      setConfirmationModalOpen(id);
    },
    [],
  );

  const closeConfirmationModal = useCallback(
    (event?: MouseEvent<HTMLButtonElement | HTMLDivElement>) => {
      if (event) {
        event.stopPropagation();
      }
      setConfirmationModalOpen(null);
    },
    [],
  );

  const handleImageDelete = useCallback(async () => {
    if (!isConfirmationModalOpen || !documentData) return;

    const token = await getToken();

    if (!token) return;

    try {
      await deleteImageService(token, isConfirmationModalOpen);
    } catch (error) {
      closeConfirmationModal();
      console.error(error);
      return;
    }

    deleteImage(isConfirmationModalOpen);
    closeConfirmationModal();
  }, [
    closeConfirmationModal,
    deleteImage,
    getToken,
    isConfirmationModalOpen,
    documentData,
  ]);

  return (
    <div
      className={classNames(
        "flex flex-grow flex-col gap-3 overflow-y-auto border-t pt-2.5",
      )}
    >
      {/*Header*/}
      <div className={classNames("flex justify-between")}>
        <div className={classNames("flex items-center gap-2")}>
          <Image
            src={ImageIcon}
            alt={"image-icon"}
            width={20}
            height={20}
            unoptimized={true}
          />
          <p className={classNames("text-sm font-normal")}>Images</p>
          <p
            className={classNames(
              "rounded bg-light-secondary px-2 py-0.5 text-sm text-muted-subtle",
            )}
          >
            {documentData?.images?.length}
          </p>
        </div>
        <Button
          variant={"text"}
          className={classNames("!p-1")}
          onClick={openAddImageModal}
        >
          <Image
            src={BlackAdd}
            alt={"black-add-icon"}
            className={classNames("m-1 cursor-pointer hover:rounded-lg")}
            unoptimized={true}
          />
        </Button>
      </div>
      {documentData?.images?.length && documentData?.images?.length > 0 && (
        <SortableImageList
          openConfirmationModal={openConfirmationModal}
          closeConfirmationModal={closeConfirmationModal}
          documentData={documentData}
        />
      )}
      <ConfirmationModal
        heading={"Are you sure you want to delete this image?"}
        description={
          "All transcripts associated with this image will also be deleted. This cannot be undone."
        }
        primaryButton={{
          label: "Delete",
          onClick: handleImageDelete,
        }}
        secondaryButton={{
          label: "Cancel",
          onClick: closeConfirmationModal,
        }}
        isOpen={!!isConfirmationModalOpen}
        handleClose={closeConfirmationModal}
      />
    </div>
  );
};
