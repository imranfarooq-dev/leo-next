import { FunctionComponent, PropsWithChildren, useCallback } from "react";
import { DocumentModal } from "@/components/common/modal/document-modal/DocumentModal";
import { AddImageDocumentModal } from "@/components/common/modal/add-image-document-modal/AddImageDocumentModal";
import { ConfirmationModal } from "@/components/common/modal/confirmation-modal";
import { useSubscriptionContext } from "@/contexts/useSubscriptionContext";
import { SubscriptionAction } from "@/contexts/actions";
import { PricingModal } from "@/components/common/modal/pricing-modal";

type Props = {};

export const DashboardModal: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  const {
    state: { showStorageWarningModal, showCreditsWarningModal },
    dispatch,
  } = useSubscriptionContext();

  const handleClose = useCallback(() => {
    dispatch({
      type: SubscriptionAction.SetStorageWarningModal,
      payload: false,
    });
    dispatch({
      type: SubscriptionAction.SetCreditsWarningModal,
      payload: false,
    });
  }, [dispatch]);

  const handleUpgradePlan = useCallback(() => {
    handleClose();
    dispatch({ type: SubscriptionAction.SetPricingModal, payload: true });
  }, [dispatch, handleClose]);

  return (
    <div>
      <DocumentModal />
      <AddImageDocumentModal />
      <PricingModal />
      <ConfirmationModal
        showIcon={true}
        heading={"You have insufficient storage left"}
        description={
          "Without storage you cannot upload images. Upgrade your plan to purchase more storage and continue working."
        }
        primaryButton={{
          label: "Upgrade Plan",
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
          label: "Upgrade Plan",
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
