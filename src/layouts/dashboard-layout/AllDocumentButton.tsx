import { Button } from "@/components/ui/Button";
import classNames from "classnames";
import Image from "next/image";
import File from "@/assets/icon/file.svg";
import { FunctionComponent, PropsWithChildren, useCallback } from "react";
import { useListStore } from "@/stores/useListStore";

type Props = {};

export const AllDocumentButton: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  const { setSelectedList } = useListStore();

  const handleAllDocuments = useCallback(() => {
    setSelectedList(null);
  }, [setSelectedList]);

  return (
    <div>
      <Button
        onClick={handleAllDocuments}
        variant={"text"}
        className={classNames("flex w-full gap-1 text-sm text-muted-secondary")}
      >
        <Image
          src={File}
          alt={"file"}
          width={20}
          height={20}
          unoptimized={true}
        />
        All items
      </Button>
    </div>
  );
};
