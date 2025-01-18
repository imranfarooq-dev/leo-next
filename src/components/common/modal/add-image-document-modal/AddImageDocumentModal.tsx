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
      <div className={classNames("flex flex-col gap-6")}>
        {/*Header*/}
        <div className={classNames("flex flex-col gap-2")}>
          <div className={classNames("flex items-start justify-between")}>
            <p className={classNames("text-left text-2xl font-bold leading-8")}>
              Add new photos
            </p>
            <Button
              variant={"text"}
              className={classNames("!p-1")}
              onClick={closeDocumentModal}
            >
              <Image src={MutedCross} alt={"muted-cross-icon"} />
            </Button>
          </div>
          <p className={classNames("text-left text-sm font-normal text-muted")}>
            {`New photos will be added to the document “${addImageDocument.selectedDocument.document_name}”`}
          </p>
        </div>
        {/*Body*/}
        {addImageDocument.modalStage === AddImageDocumentStage.UploadImage && (
          <UploadImageBody />
        )}
        {addImageDocument.modalStage === AddImageDocumentStage.Confirmation && (
          <ConfirmAutomation />
        )}
        <AddImageModalFooter />
      </div>
    </Modal>
  );
};
