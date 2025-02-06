import { FunctionComponent, PropsWithChildren } from "react";
import classNames from "classnames";
import AlertIcon from "@/assets/icon/alert.svg";
import BlackCross from "@/assets/icon/black-cross.svg";
import Image from "next/image";
import { Button } from "@/components/ui/Button";

type Props = {
  title: string;
  subtitle: string;
  button: { label: string; onClick: () => void };
  handleClose: () => void;
};

export const Alert: FunctionComponent<PropsWithChildren<Props>> = ({
  title,
  subtitle,
  button,
  handleClose,
}) => {
  return (
    <div className={classNames("flex gap-5 rounded-lg bg-error/20 p-4")}>
      <Image src={AlertIcon} alt={"alert-icon"} unoptimized={true} />
      <div className={classNames("flex flex-1 flex-col gap-1")}>
        <p className={classNames("text-sm font-bold text-error")}>{title}</p>
        <p className={classNames("text-sm font-normal text-error")}>
          {subtitle}
        </p>
        <Button
          className={classNames(
            "mt-2  border bg-white !py-2.5 px-5 !text-black hover:bg-white/90",
          )}
          variant={"default"}
          onClick={button.onClick}
        >
          {button.label}
        </Button>
      </div>
      <Button variant={"icon"} onClick={handleClose}>
        <Image src={BlackCross} alt={"cross-icon"} unoptimized={true} />
      </Button>
    </div>
  );
};
