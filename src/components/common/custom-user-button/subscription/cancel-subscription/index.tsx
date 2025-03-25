import classNames from "classnames";
import { FunctionComponent, useCallback } from "react";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@clerk/nextjs";
import { cancelSubscription } from "@/services/subscription-service";
import { useSubscriptionStore } from "@/stores/useSubscriptionStore";

type Props = {};

export const CancelSubscription: FunctionComponent<Props> = () => {
  const { fetchSubscriptionData } = useSubscriptionStore();

  const handleCancelSubscription = useCallback(async () => {
    await cancelSubscription();
    await fetchSubscriptionData();
  }, [fetchSubscriptionData]);

  return (
    <div className={classNames("flex flex-col gap-4")}>
      <p
        className={classNames("text-normal font-semibold text-muted-secondary")}
      >
        Cancel Subscription
      </p>
      <Button variant={"alert"} onClick={handleCancelSubscription}>
        Cancel Subscription
      </Button>
    </div>
  );
};
