import { FunctionComponent, PropsWithChildren, useState } from "react";
import Modal from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import classNames from "classnames";
import Image from "next/image";

// Format date as "5 May 2025"
const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

export enum SubscriptionActionType {
  UPGRADE = "upgrade",
  DOWNGRADE = "downgrade",
  CANCEL = "cancel",
  RESUME = "resume",
}

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  actionType: SubscriptionActionType;
  currentPlanName?: string;
  newPlanName?: string;
  effectiveDate?: string;
};

export const SubscriptionConfirmationModal: FunctionComponent<
  PropsWithChildren<Props>
> = ({
  isOpen,
  onClose,
  onConfirm,
  actionType,
  currentPlanName,
  newPlanName,
  effectiveDate,
}) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleConfirm = async () => {
    setIsLoading(true);
    try {
      await onConfirm();
    } catch (error) {
      console.error("Error during subscription action:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getTitle = () => {
    switch (actionType) {
      case SubscriptionActionType.UPGRADE:
        return "Confirm upgrade";
      case SubscriptionActionType.DOWNGRADE:
        return "Confirm downgrade";
      case SubscriptionActionType.CANCEL:
        return "Confirm cancellation";
      case SubscriptionActionType.RESUME:
        return "Confirm resume";
      default:
        return "Confirm action";
    }
  };

  const getMessage = () => {
    switch (actionType) {
      case SubscriptionActionType.UPGRADE:
        return (
          <>
            You are about to upgrade from the{" "}
            <span className="font-bold">{currentPlanName}</span> plan to the{" "}
            <span className="font-bold">{newPlanName}</span> plan. This change
            will be effective immediately and you will be charged the prorated
            difference for the remainder of your billing cycle.
          </>
        );
      case SubscriptionActionType.DOWNGRADE:
        return (
          <>
            You are about to downgrade from the{" "}
            <span className="font-bold">{currentPlanName}</span> plan to the{" "}
            <span className="font-bold">{newPlanName}</span> plan. This change
            will take effect at the end of your current billing period on{" "}
            <span className="font-bold">
              {effectiveDate ? formatDate(effectiveDate) : effectiveDate}
            </span>
            .
          </>
        );
      case SubscriptionActionType.CANCEL:
        return (
          <>
            You are about to cancel your{" "}
            <span className="font-bold">{currentPlanName}</span> plan
            subscription. Your subscription will remain active until the end of
            your current billing period on{" "}
            <span className="font-bold">
              {effectiveDate ? formatDate(effectiveDate) : effectiveDate}
            </span>
            .
          </>
        );
      case SubscriptionActionType.RESUME:
        return (
          <>
            You are about to resume your{" "}
            <span className="font-bold">{currentPlanName}</span> plan
            subscription. Your subscription will continue and you won&apos;t be
            billed until your next billing date.
          </>
        );
      default:
        return "Are you sure you want to proceed with this action?";
    }
  };

  const getConfirmButtonText = () => {
    switch (actionType) {
      case SubscriptionActionType.UPGRADE:
        return "Upgrade now";
      case SubscriptionActionType.DOWNGRADE:
        return "Downgrade";
      case SubscriptionActionType.CANCEL:
        return "Cancel subscription";
      case SubscriptionActionType.RESUME:
        return "Resume subscription";
      default:
        return "Confirm";
    }
  };

  const getButtonVariant = () => {
    switch (actionType) {
      case SubscriptionActionType.CANCEL:
        return "alert";
      default:
        return "default";
    }
  };

  const getIcon = () => {
    switch (actionType) {
      case SubscriptionActionType.UPGRADE:
        return (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-12 w-12 text-green-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 11l3-3m0 0l3 3m-3-3v8m0-13a9 9 0 110 18 9 9 0 010-18z"
            />
          </svg>
        );
      case SubscriptionActionType.DOWNGRADE:
        return (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-12 w-12 text-amber-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 13l-3 3m0 0l-3-3m3 3V8m0 13a9 9 0 110-18 9 9 0 010 18z"
            />
          </svg>
        );
      case SubscriptionActionType.CANCEL:
        return (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-12 w-12 text-red-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        );
      case SubscriptionActionType.RESUME:
        return (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-12 w-12 text-green-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        );
      default:
        return (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-12 w-12 text-blue-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        );
    }
  };

  const getSecurityText = () => {
    if (actionType === SubscriptionActionType.UPGRADE) {
      return "Your payment information is secure. You will only be charged for the prorated difference.";
    } else if (actionType === SubscriptionActionType.DOWNGRADE) {
      return "You will continue to have access to your current plan until the end of your billing period.";
    } else if (actionType === SubscriptionActionType.CANCEL) {
      return "You won't be charged after your current subscription period ends.";
    } else if (actionType === SubscriptionActionType.RESUME) {
      return "Your subscription will continue with no interruption to your service.";
    }
    return "";
  };

  return (
    <Modal isOpen={isOpen} className="sm:max-w-lg">
      <div className="flex flex-col gap-6 p-2">
        <div className="flex items-center border-b pb-4">
          <div className="mr-4">{getIcon()}</div>
          <h3 className="text-2xl font-bold">{getTitle()}</h3>
        </div>

        <div className="rounded-lg bg-gray-50 p-4">
          <p className="text-base leading-relaxed text-gray-700">
            {getMessage()}
          </p>
        </div>

        <div className="flex items-center rounded-lg border border-blue-100 bg-blue-50 p-4 text-sm text-gray-600">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="mr-2 h-5 w-5 text-blue-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <p>{getSecurityText()}</p>
        </div>

        <div className="mt-4 flex justify-end gap-4 border-t pt-4">
          <Button
            variant="outline"
            onClick={onClose}
            className="px-6 font-medium"
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            variant={getButtonVariant()}
            onClick={handleConfirm}
            className="px-6 font-medium"
            disabled={isLoading}
          >
            {isLoading ? (
              <div className="flex items-center">
                <svg
                  className="-ml-1 mr-2 h-4 w-4 animate-spin text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Processing...
              </div>
            ) : (
              getConfirmButtonText()
            )}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
