import classNames from "classnames";
import Image from "next/image";
import { FunctionComponent, useCallback } from "react";
import AlertInfo from "@/assets/icon/alert-info.svg";
import { Button } from "@/components/ui/Button";
import { useSubscriptionContext } from "@/contexts/useSubscriptionContext";
import { SubscriptionAction } from "@/contexts/actions";

type Props = {};

export const NoCreditAlert: FunctionComponent<Props> = () => {
  const { dispatch } = useSubscriptionContext();

  const handleUpgradeClick = useCallback(() => {
    dispatch({ type: SubscriptionAction.SetPricingModal, payload: true });
  }, [dispatch]);

  return (
    <div
      className={classNames(
        "flex items-center gap-4 rounded-lg border border-error bg-error-secondary p-3 text-error",
      )}
    >
      <Image src={AlertInfo} alt={"logo"} width={20} height={20} />
      <div className={classNames("flex flex-1 flex-col gap-1 text-sm")}>
        <p className={classNames("font-bold")}>You have 0 credit</p>
        <p>
          Without credits you cannot transcribe files. Upgrade your plan and
          purchase more credits to continue working.
        </p>
      </div>
      <Button
        onClick={handleUpgradeClick}
        variant={"default"}
        className={classNames("bg-white text-sm font-bold !text-black")}
      >
        Upgrade plan
      </Button>
    </div>
  );
};
