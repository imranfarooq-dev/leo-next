import { FunctionComponent } from "react";
import Modal from "@/components/ui/Modal";
import classNames from "classnames";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import MutedCross from "@/assets/icon/muted-cross.svg";

type Props = {
  isOpen: boolean;
  onClose: () => void;
};

export const MobileWarningModal: FunctionComponent<Props> = ({
  isOpen,
  onClose,
}) => {
  return (
    <Modal isOpen={isOpen}>
      <div className={classNames("flex flex-col gap-6")}>
        <div className={classNames("flex items-start justify-between gap-3")}>
          <p className={classNames("text-left text-2xl font-bold leading-8")}>
            Non-mobile experience recommended
          </p>
          <Button
            variant={"text"}
            className={classNames("!p-1")}
            onClick={onClose}
          >
            <Image
              src={MutedCross}
              alt={"muted-cross-icon"}
              unoptimized={true}
            />
          </Button>
        </div>
        <p className={classNames("text-left text-base font-normal text-muted")}>
          Leo is optimized for laptops and desktop computers. While you can
          browse on mobile, we recommend using a larger screen for the best
          experience.
        </p>
        <Button onClick={onClose} className={classNames("w-full")}>
          Continue anyway
        </Button>
      </div>
    </Modal>
  );
};
