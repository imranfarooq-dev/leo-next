import classNames from "classnames";
import Image from "next/image";
import Add from "@/assets/icon/add.svg";
import { Button } from "@/components/ui/Button";
import { useDocumentStore } from "@/stores/useDocumentStore";
import { FunctionComponent, PropsWithChildren, useCallback } from "react";

type Props = {};

export const AddDocumentButton: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  const { setShowAddDocumentModal } = useDocumentStore();

  const openAddDocumentModal = useCallback(() => {
    setShowAddDocumentModal(true);
  }, [setShowAddDocumentModal]);

  return (
    <Button
      variant={"outline"}
      onClick={openAddDocumentModal}
      className={classNames(
        "flex items-center gap-1.5 text-nowrap rounded-lg text-muted-secondary lg:px-5",
      )}
    >
      <Image src={Add} alt={"add-icon"} unoptimized={true} />
      <p className={classNames("text-sm")}> New item</p>
    </Button>
  );
};
