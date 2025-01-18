import { Button } from "@/components/ui/Button";
import classNames from "classnames";
import Image from "next/image";
import File from "@/assets/icon/file.svg";
import { FunctionComponent, PropsWithChildren, useCallback } from "react";
import { useListContext } from "@/contexts/useListContext";
import { ListAction } from "@/contexts/actions";

type Props = {};

export const AllDocumentButton: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  const { dispatch } = useListContext();

  const handleAllDocuments = useCallback(() => {
    dispatch({ type: ListAction.SetSelectedList, payload: null });
  }, [dispatch]);

  return (
    <div>
      <Button
        onClick={handleAllDocuments}
        variant={"text"}
        className={classNames("flex w-full gap-1 text-sm text-muted-secondary")}
      >
        <Image src={File} alt={"file"} width={20} height={20} />
        All Documents
      </Button>
    </div>
  );
};
