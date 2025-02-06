import { FunctionComponent, PropsWithChildren, useCallback } from "react";
import classNames from "classnames";
import Document from "@/assets/icon/document.svg";
import WhiteAdd from "@/assets/icon/white-add.svg";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { useDocumentContext } from "@/contexts/useDocumentContext";
import { DocumentAction } from "@/contexts/actions";

type Props = {};

export const NoDocument: FunctionComponent<PropsWithChildren<Props>> = () => {
  const { dispatch } = useDocumentContext();

  const openAddDocumentModal = useCallback(() => {
    dispatch({ type: DocumentAction.SetShowAddDocumentModal, payload: true });
  }, [dispatch]);

  return (
    <div className={classNames("flex flex-col items-center gap-5")}>
      <Image src={Document} alt={"document-icon"} unoptimized={true} />
      <div className={classNames("mt-1 flex flex-col gap-2 text-center")}>
        <p className={classNames("font-semibold")}>No items here yet</p>
        <p className={classNames("text-sm text-muted")}>
          Add one to get started
        </p>
      </div>
      <Button
        className={classNames(
          "flex items-center gap-1.5 px-5 text-sm font-bold",
        )}
        onClick={openAddDocumentModal}
      >
        <Image
          src={WhiteAdd}
          alt={"add-icon"}
          className={"fill-white"}
          height={20}
          width={20}
          unoptimized={true}
        />
        New item
      </Button>
    </div>
  );
};
