import { FunctionComponent, PropsWithChildren, useCallback } from "react";
import { DocumentModal } from "@/components/common/modal/document-modal/DocumentModal";
import { AddImageDocumentModal } from "@/components/common/modal/add-image-document-modal/AddImageDocumentModal";
import { ConfirmationModal } from "@/components/common/modal/confirmation-modal";
import { useSubscriptionStore } from "@/stores/useSubscriptionStore";
import { PricingModal } from "@/components/common/modal/pricing-modal";
import { InitialPricingModal } from "@/components/common/modal/initial-pricing-modal";
type Props = {};

export const DashboardModal: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  const {
    showStorageWarningModal,
    showCreditsWarningModal,
    setStorageWarningModal,
    setCreditsWarningModal,
    setPricingModal,
  } = useSubscriptionStore();

  const handleClose = useCallback(() => {
    setStorageWarningModal(false);
    setCreditsWarningModal(false);
  }, [setStorageWarningModal, setCreditsWarningModal]);

  const handleUpgradePlan = useCallback(() => {
    handleClose();
    setPricingModal(true);
  }, [handleClose, setPricingModal]);

  return (
    <div>
      <DocumentModal />
      <AddImageDocumentModal />
      <InitialPricingModal />
      <PricingModal />
      <ConfirmationModal
        showIcon={true}
        heading={"You have insufficient storage left"}
        description={
          "Without storage you cannot upload images. Upgrade your plan to purchase more storage and continue working."
        }
        primaryButton={{
          label: "Upgrade plan",
          buttonVariant: "default",
          onClick: handleUpgradePlan,
        }}
        secondaryButton={{ label: "Cancel", onClick: handleClose }}
        isOpen={showStorageWarningModal}
        handleClose={handleClose}
      />
      <ConfirmationModal
        showIcon={true}
        heading={"You have insufficient credits left"}
        description={
          "Without credits you cannot transcribe files. Upgrade your plan and purchase more credits to continue working."
        }
        primaryButton={{
          label: "Upgrade plan",
          buttonVariant: "default",
          onClick: handleUpgradePlan,
        }}
        secondaryButton={{ label: "Cancel", onClick: handleClose }}
        isOpen={showCreditsWarningModal}
        handleClose={handleClose}
      />
    </div>
  );
};
