import classNames from "classnames";
import Image from "next/image";
import Add from "@/assets/icon/add.svg";
import { Button } from "@/components/ui/Button";
import { useDocumentContext } from "@/contexts/useDocumentContext";
import { FunctionComponent, PropsWithChildren, useCallback } from "react";
import { DocumentAction } from "@/contexts/actions";

type Props = {};

export const AddDocumentButton: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  const { dispatch } = useDocumentContext();

  const openAddDocumentModal = useCallback(() => {
    dispatch({ type: DocumentAction.SetShowAddDocumentModal, payload: true });
  }, [dispatch]);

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
