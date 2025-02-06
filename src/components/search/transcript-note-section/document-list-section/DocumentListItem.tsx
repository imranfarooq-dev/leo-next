import { FunctionComponent, PropsWithChildren } from "react";
import classNames from "classnames";
import Image from "next/image";
import File from "@/assets/icon/file.svg";

type Props = {
  label: string;
  isSelected: boolean;
  count: number;
  handleClick: () => void;
};

export const DocumentListItem: FunctionComponent<PropsWithChildren<Props>> = ({
  label,
  isSelected,
  count,
  handleClick,
}) => {
  return (
    <div
      onClick={handleClick}
      className={classNames(
        "flex cursor-pointer items-center gap-1 rounded-lg p-2 hover:bg-light-foreground",
        { "bg-light-foreground": isSelected },
      )}
    >
      <Image
        src={File}
        alt={"document-icon"}
        width={20}
        height={20}
        unoptimized={true}
      />
      <p className={classNames("flex-1 text-sm font-semibold")}>{label}</p>
      <p className={classNames("text-sm text-muted")}>{`(${count})`}</p>
    </div>
  );
};
