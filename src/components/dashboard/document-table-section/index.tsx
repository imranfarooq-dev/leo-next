import { FunctionComponent, PropsWithChildren, useRef } from "react";
import classNames from "classnames";
import { DocumentTable } from "@/components/dashboard/document-table-section/document-table";
import { useDocumentContext } from "@/contexts/useDocumentContext";
import { MetaDataDrawer } from "../metadata-drawer";
import { Table } from "@tanstack/react-table";
import { Document } from "@/types/dashboard";
import { DocumentTableHeader } from "@/components/dashboard/document-table-section/document-table-header";
import { NoCreditAlert } from "@/components/common/alert/NoCreditAlert";
import { useSubscriptionContext } from "@/contexts/useSubscriptionContext";

type Props = {};

export const DocumentTableSection: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  const tableRef = useRef<Table<Document> | null>(null);
  const {
    state: { showNoCreditAlert },
  } = useSubscriptionContext();

  return (
    <div className={classNames("flex size-full")}>
      <div
        className={classNames(
          "min-w-0 flex-1 overflow-hidden",
          "flex flex-col gap-4 px-6 pb-10 pt-5",
        )}
      >
        {showNoCreditAlert && <NoCreditAlert />}
        <DocumentTableHeader tableRef={tableRef} />
        <div className={classNames("min-w-0 flex-1 overflow-auto")}>
          <DocumentTable tableRef={tableRef} />
        </div>
      </div>
      <MetaDataDrawer />
    </div>
  );
};
