import { FunctionComponent, PropsWithChildren, useCallback } from "react";
import Modal from "@/components/ui/Modal";
import classNames from "classnames";
import { useDocumentContext } from "@/contexts/useDocumentContext";
import { DocumentAction } from "@/contexts/actions";
import MutedCross from "@/assets/icon/muted-cross.svg";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { DocumentModalFooter } from "@/components/common/modal/document-modal/DocumentModalFooter";
import { UploadImageBody } from "@/components/common/modal/document-modal/upload-image";
import { AddDocumentStage } from "@/shared/constants";
import { DocumentDetailBody } from "@/components/common/modal/document-modal/document-detail";
import { ConfirmAutomation } from "@/components/common/modal/document-modal/confirm-automation";

type Props = {};

export const DocumentModal: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  const {
    state: { showAddDocumentModal, addDocument },
    dispatch,
  } = useDocumentContext();

  const closeDocumentModal = useCallback(() => {
    dispatch({ type: DocumentAction.SetShowAddDocumentModal, payload: false });
  }, [dispatch]);

  return (
    <Modal isOpen={showAddDocumentModal}>
      <div className={classNames("flex flex-col gap-6")}>
        {/*Header*/}
        <div className={classNames("flex items-start justify-between")}>
          {addDocument.modalStage === AddDocumentStage.Confirmation ? (
            <p className={classNames("text-left text-2xl font-bold leading-8")}>
              Confirm the automated transcription
            </p>
          ) : (
            <p
              className={classNames("text-lg font-bold")}
            >{`Step ${addDocument.modalStage === AddDocumentStage.UploadImage ? "1/2" : "2/2"}`}</p>
          )}
          <Button
            variant={"text"}
            className={classNames("!p-1")}
            onClick={closeDocumentModal}
          >
            <Image src={MutedCross} alt={"muted-cross-icon"} />
          </Button>
        </div>
        {/*Body*/}
        {addDocument.modalStage === AddDocumentStage.UploadImage && (
          <UploadImageBody />
        )}
        {addDocument.modalStage === AddDocumentStage.DocumentDetail && (
          <DocumentDetailBody />
        )}
        {addDocument.modalStage === AddDocumentStage.Confirmation && (
          <ConfirmAutomation />
        )}
        <DocumentModalFooter />
      </div>
    </Modal>
  );
};
