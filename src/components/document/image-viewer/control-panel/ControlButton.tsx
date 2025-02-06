import { FunctionComponent, PropsWithChildren } from "react";
import classNames from "classnames";
import Image, { StaticImageData } from "next/image";

type Props = {
  icon: StaticImageData;
  isActive: boolean;
  onClick: () => void;
  className?: string;
};

export const ControlButton: FunctionComponent<PropsWithChildren<Props>> = ({
  icon,
  isActive,
  onClick,
  className,
}) => {
  return (
    <button
      onClick={onClick}
      className={classNames(
        "flex size-7 items-center justify-center rounded p-1",
        {
          "bg-border": isActive,
          "active:bg-border": !isActive,
        },
        className,
      )}
    >
      <Image src={icon} alt={`${icon}-icon`} unoptimized={true} />
    </button>
  );
};
