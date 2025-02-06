import { useDocumentContext } from "@/contexts/useDocumentContext";
import { useCallback } from "react";
import { DocumentAction } from "@/contexts/actions";
import Modal from "@/components/ui/Modal";
import classNames from "classnames";
import { AddImageDocumentStage } from "@/shared/constants";
import { Button } from "@/components/ui/Button";
import Image from "next/image";
import MutedCross from "@/assets/icon/muted-cross.svg";
import { UploadImageBody } from "@/components/common/modal/add-image-document-modal/upload-image";
import { AddImageModalFooter } from "@/components/common/modal/add-image-document-modal/AddImageModalFooter";
import { ConfirmAutomation } from "@/components/common/modal/add-image-document-modal/confirm-automation";

export const AddImageDocumentModal = () => {
  const {
    state: { showAddImageDocumentModal, addImageDocument },
    dispatch,
  } = useDocumentContext();

  const closeDocumentModal = useCallback(() => {
    dispatch({
      type: DocumentAction.SetShowAddImageDocumentModal,
      payload: false,
    });
  }, [dispatch]);

  return (
    <Modal isOpen={showAddImageDocumentModal}>
      <div className={classNames("flex h-[60vh] flex-col gap-6")}>
        {/*Header*/}
        <div className={classNames("flex items-start justify-between")}>
          <p className={classNames("text-left text-2xl font-bold leading-8")}>
            Add new images
          </p>
          <Button
            variant={"text"}
            className={classNames("!p-1")}
            onClick={closeDocumentModal}
          >
            <Image
              src={MutedCross}
              alt={"muted-cross-icon"}
              unoptimized={true}
            />
          </Button>
        </div>
        <p className={classNames("text-left text-sm font-normal text-muted")}>
          {`New images will be added to the item “${addImageDocument.selectedDocument.document_name}”`}
        </p>
        {/*Body*/}
        {addImageDocument.modalStage === AddImageDocumentStage.UploadImage && (
          <div className="max-h-full min-h-0 flex-1">
            <UploadImageBody />
          </div>
        )}
        {addImageDocument.modalStage === AddImageDocumentStage.Confirmation && (
          <div className="min-h-0 flex-1 overflow-y-auto">
            <ConfirmAutomation />
          </div>
        )}
        <div className="mt-auto border-t pt-4">
          <AddImageModalFooter />
        </div>
      </div>
    </Modal>
  );
};
