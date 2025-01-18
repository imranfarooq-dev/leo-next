import classNames from "classnames";
import { FunctionComponent, useCallback } from "react";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@clerk/nextjs";
import { cancelSubscription } from "@/services/subscription-service";
import { useSubscriptionContext } from "@/contexts/useSubscriptionContext";

type Props = {};

export const CancelSubscription: FunctionComponent<Props> = () => {
  const { fetchSubscriptionStatusInfo } = useSubscriptionContext();
  const { getToken } = useAuth();

  const handleCancelSubscription = useCallback(async () => {
    const token = await getToken();

    if (!token) return;

    await cancelSubscription(token);
    await fetchSubscriptionStatusInfo();
  }, [fetchSubscriptionStatusInfo, getToken]);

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
