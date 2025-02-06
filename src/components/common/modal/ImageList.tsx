import { FunctionComponent, PropsWithChildren } from "react";
import classNames from "classnames";
import { Checkbox } from "@/components/ui/Checkbox";
import { Button } from "@/components/ui/Button";
import Image from "next/image";
import Trash from "@/assets/icon/trash.svg";

type Props = {
  imageName: string;
  isChecked: boolean;
  handleDelete: () => void;
  handleSelectImage: () => void;
};

export const ImageList: FunctionComponent<PropsWithChildren<Props>> = ({
  imageName,
  isChecked,
  handleDelete,
  handleSelectImage,
}) => {
  return (
    <div
      className={classNames(
        "flex items-center gap-2 border-b py-2 last:border-none",
      )}
    >
      <Checkbox checked={isChecked} onChange={handleSelectImage} />
      <div
        className={classNames(
          "flex-1 text-left text-sm font-normal text-muted-secondary",
        )}
      >
        {imageName}
      </div>
      <Button
        variant={"text"}
        className={classNames("!p-1")}
        onClick={handleDelete}
      >
        <Image src={Trash} alt={"trash-icon"} unoptimized={true} />
      </Button>
    </div>
  );
};
