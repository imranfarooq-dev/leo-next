import classNames from "classnames";
import { FunctionComponent, useCallback, useState, useMemo } from "react";
import { Button } from "@/components/ui/Button";
import { cancelSubscription } from "@/services/subscription-service";
import { useSubscriptionStore } from "@/stores/useSubscriptionStore";
import {
  SubscriptionConfirmationModal,
  SubscriptionActionType,
} from "@/components/common/modal/subscription-confirmation-modal";

// Format date as "5 May 2025"
const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

type Props = {};

export const CancelSubscription: FunctionComponent<Props> = () => {
  const {
    fetchSubscriptionData,
    current_period_end,
    status,
    stripe_price_id,
    cancel_at_period_end,
  } = useSubscriptionStore();
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const handleConfirmCancel = useCallback(async () => {
    await cancelSubscription();
    await fetchSubscriptionData();
    setShowConfirmModal(false);
  }, [fetchSubscriptionData]);

  const currentPlanName = useMemo(() => {
    // This is a simplified version; in production you'd likely want to fetch the plan name from the plans list
    return "current subscription";
  }, []);

  const effectiveDate = useMemo(() => {
    if (current_period_end) {
      return current_period_end;
    }
    return "";
  }, [current_period_end]);

  // Don't show the cancel button if already scheduled to cancel
  if (cancel_at_period_end) {
    return null;
  }

  return (
    <div className={classNames("flex flex-col gap-4")}>
      <p
        className={classNames("text-normal font-semibold text-muted-secondary")}
      >
        Cancel subscription
      </p>
      <Button variant={"alert"} onClick={() => setShowConfirmModal(true)}>
        Cancel subscription
      </Button>

      <SubscriptionConfirmationModal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        onConfirm={handleConfirmCancel}
        actionType={SubscriptionActionType.CANCEL}
        currentPlanName={currentPlanName}
        effectiveDate={effectiveDate}
      />
    </div>
  );
};
