import classNames from "classnames";
import { FunctionComponent, PropsWithChildren, MouseEvent } from "react";
import Image from "next/image";
import MutedCross from "@/assets/icon/muted-cross.svg";

type Props = {
  label: string;
  handleDelete?: (event: MouseEvent<HTMLDivElement>) => void;
};

export const ListChip: FunctionComponent<PropsWithChildren<Props>> = ({
  label,
  handleDelete,
}) => {
  return (
    <div
      className={classNames(
        "flex items-center gap-1.5 rounded-md border bg-light-foreground px-1.5 py-0.5 text-sm text-muted-secondary",
      )}
    >
      {label}
      {handleDelete && (
        <div
          onClick={handleDelete}
          className={classNames("min-w-4 hover:cursor-pointer")}
        >
          <Image
            src={MutedCross}
            alt={"muted-cross"}
            height={16}
            width={16}
            unoptimized={true}
          />
        </div>
      )}
    </div>
  );
};
