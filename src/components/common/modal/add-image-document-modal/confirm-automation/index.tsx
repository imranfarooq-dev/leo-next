import { FunctionComponent, PropsWithChildren, useMemo } from "react";
import classNames from "classnames";
import { Popover } from "@/components/ui/Popover";
import { useDocumentContext } from "@/contexts/useDocumentContext";
import MutedInfo from "@/assets/icon/muted-info.svg";
import { useSubscriptionStore } from "@/stores/useSubscriptionStore";
import { TRANSCRIBE_COST } from "@/shared/constants";
import { calculateUpdatedCredits } from "@/shared/utils";

type Props = {};

export const ConfirmAutomation: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  const {
    state: { addImageDocument },
  } = useDocumentContext();
  const { lifetime_credits, monthly_credits } = useSubscriptionStore();

  const confirmationInfo = useMemo(() => {
    const cost = TRANSCRIBE_COST * addImageDocument.selectedImages.size;
    const {
      monthly_credits: new_monthly_credits,
      lifetime_credits: new_lifetime_credits,
    } = calculateUpdatedCredits(cost, monthly_credits, lifetime_credits);
    return {
      cost,
      monthly_credits: new_monthly_credits,
      lifetime_credits: new_lifetime_credits,
    };
  }, [addImageDocument.selectedImages.size, lifetime_credits, monthly_credits]);

  return (
    <div
      className={classNames(
        "flex flex-col gap-5 rounded-lg border border-light-tertiary",
      )}
    >
      <div
        className={classNames("flex flex-col gap-2 bg-light-foreground p-4")}
      >
        <div className={classNames("flex gap-3 text-sm font-bold")}>
          <p className={classNames("flex flex-1 items-center gap-1 text-left")}>
            You are going to use{" "}
            <Popover icon={MutedInfo}>
              <p className={classNames("text-xs font-normal text-muted")}>
                Monthly credits are used before lifetime credits. Monthly
                credits refresh each month. Lifetime credits roll over and can
                be purchased separately.
              </p>
            </Popover>
          </p>
          <p>{`${confirmationInfo.cost} credits`}</p>
        </div>
        <p className={classNames("text-left text-sm font-normal text-muted")}>
          {`${TRANSCRIBE_COST} credit x ${addImageDocument.selectedImages.size} images`}
        </p>
      </div>
      <div className={classNames("flex flex-col gap-2 p-4 pt-0")}>
        <div className={classNames("flex gap-3 text-sm font-bold")}>
          <p className={classNames("flex-1 text-left")}>
            Remaining credits after transcription
          </p>
        </div>
        <div className={classNames("flex flex-col gap-1")}>
          <p className={classNames("text-left text-sm font-normal text-muted")}>
            {`${confirmationInfo.monthly_credits} monthly credits`}
          </p>
          <p className={classNames("text-left text-sm font-normal text-muted")}>
            {`${confirmationInfo.lifetime_credits} lifetime credits`}
          </p>
        </div>
      </div>
    </div>
  );
};
