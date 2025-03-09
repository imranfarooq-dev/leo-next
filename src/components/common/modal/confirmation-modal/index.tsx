import {
  FunctionComponent,
  PropsWithChildren,
  MouseEvent,
  ReactNode,
} from "react";
import Modal from "@/components/ui/Modal";
import classNames from "classnames";
import Image from "next/image";
import MutedCross from "@/assets/icon/muted-cross.svg";
import Warning from "@/assets/icon/warning.svg";
import { Button } from "@/components/ui/Button";

type ButtonVariant = "default" | "outline" | "text" | "alert" | "icon";

type Props = {
  showIcon?: boolean;
  heading: string;
  description: ReactNode;
  primaryButton: {
    label: string;
    onClick: (event: MouseEvent<HTMLButtonElement>) => void;
    buttonVariant?: ButtonVariant;
    disabled?: boolean;
  };
  secondaryButton?: {
    label: string;
    onClick: (event: MouseEvent<HTMLButtonElement>) => void;
  };
  isOpen: boolean;
  handleClose: (event: MouseEvent<HTMLButtonElement>) => void;
};

export const ConfirmationModal: FunctionComponent<PropsWithChildren<Props>> = ({
  showIcon,
  heading,
  description,
  primaryButton,
  secondaryButton,
  isOpen,
  handleClose,
  children,
}) => {
  return (
    <Modal isOpen={isOpen}>
      <div className={classNames("flex flex-col gap-6")}>
        <div className={classNames("flex flex-col gap-2")}>
          <div className={classNames("flex items-start justify-between gap-3")}>
            <div className={classNames("flex gap-2")}>
              {showIcon && (
                <Image src={Warning} alt={"warning-icon"} unoptimized={true} />
              )}
              <p
                className={classNames("text-left text-2xl font-bold leading-8")}
              >
                {heading}
              </p>
            </div>
            <Button
              variant={"text"}
              className={classNames("!p-1")}
              onClick={handleClose}
            >
              <Image
                src={MutedCross}
                alt={"muted-cross-icon"}
                unoptimized={true}
              />
            </Button>
          </div>
          <div
            className={classNames("text-left text-base font-normal text-muted")}
          >
            {description}
          </div>
          {children}
        </div>
        <div
          className={classNames("flex w-full gap-3", {
            "justify-between": secondaryButton,
            "justify-end": !secondaryButton,
          })}
        >
          {secondaryButton && (
            <Button
              variant={"outline"}
              className={classNames("!px-5 !py-2.5")}
              onClick={secondaryButton.onClick}
            >
              {secondaryButton.label}
            </Button>
          )}
          <Button
            variant={primaryButton.buttonVariant ?? "alert"}
            className={classNames("!px-5 !py-2.5")}
            onClick={primaryButton.onClick}
            disabled={primaryButton.disabled}
          >
            {primaryButton.label}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
