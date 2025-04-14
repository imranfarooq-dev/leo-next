import { FunctionComponent, PropsWithChildren } from "react";
import Image from "next/image";
import classNames from "classnames";
import { ToolTip } from "@/components/ui/tooltip";

type Props = {
  label: string;
  imgSrc?: string;
};

export const TableTitle: FunctionComponent<PropsWithChildren<Props>> = ({
  label,
  imgSrc,
}) => {
  return (
    <div className={classNames("flex items-center gap-2 py-1")}>
      {imgSrc && (
        <div className="relative size-6 flex-shrink-0">
          <Image
            src={imgSrc}
            alt={"title-img"}
            fill
            className={classNames("rounded object-cover")}
            sizes="24px"
            unoptimized={true}
          />
        </div>
      )}
      <ToolTip containerClassName="min-w-0 " label={label}>
        <p
          className={classNames(
            "overflow-hidden text-ellipsis whitespace-nowrap",
          )}
        >
          {label}
        </p>
      </ToolTip>
    </div>
  );
};
