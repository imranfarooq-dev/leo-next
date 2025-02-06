import { FunctionComponent, PropsWithChildren } from "react";
import classNames from "classnames";
import Image from "next/image";
import {
  ColumnHelper,
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  HeaderGroup,
  Table,
  useReactTable,
} from "@tanstack/react-table";
import DownloadFile from "@/assets/icon/download-file.svg";
import { Invoice, InvoiceStatus } from "@/types/dashboard";
import { ToolTip } from "@/components/ui/tooltip";

type Props = {
  invoices: Invoice[];
};

const columnHelper: ColumnHelper<Invoice> = createColumnHelper<Invoice>();

const columns = [
  columnHelper.accessor("id", {
    header: "Invoice number",
    cell: (info) => (
      <ToolTip
        label={info.getValue()}
        className={"z-[1000000] !max-w-fit cursor-pointer"}
      >
        <p className={classNames("max-w-34 cursor-pointer truncate")}>
          {info.getValue()}
        </p>
      </ToolTip>
    ),
  }),
  columnHelper.accessor("amount", {
    header: "Amount",
    cell: (info) => `$${info.getValue()}`,
  }),
  columnHelper.accessor("status", {
    header: "Type",
    cell: (info) => (
      <p
        className={classNames(
          " rounded-lg border  border-error bg-error/10 p-2.5 text-center",
          {
            "!border-success !bg-success/10":
              info.getValue() === InvoiceStatus.Paid,
          },
        )}
      >
        {info.getValue()}
      </p>
    ),
  }),
  columnHelper.accessor("createdAt", {
    header: "Created Date",
    cell: (info) => new Date(info.getValue() * 1000).toDateString(),
  }),
  columnHelper.display({
    id: "action",
    cell: ({ row }) => (
      <a
        href={row.original.pdfUrl ?? ""}
        target="_blank"
        rel="noreferrer"
        className={classNames(
          "flex size-7 items-center justify-center rounded-lg p-1 hover:bg-light-tertiary active:bg-light-foreground",
        )}
      >
        <Image
          src={DownloadFile}
          alt={"download-file"}
          width={20}
          height={20}
          unoptimized={true}
        />
      </a>
    ),
  }),
];

export const InvoiceTable: FunctionComponent<PropsWithChildren<Props>> = ({
  invoices,
}) => {
  const table: Table<Invoice> = useReactTable({
    columns,
    data: invoices,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className={classNames("rounded-lg border")}>
      <table className={classNames("w-full table-auto")}>
        <thead className={classNames("border-b")}>
          {table.getHeaderGroups().map((headerGroup: HeaderGroup<Invoice>) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <th
                  key={header.id}
                  onClick={header.column.getToggleSortingHandler()}
                  className={classNames(
                    "w-fit px-5 py-2.5",
                    "overflow-hidden text-ellipsis whitespace-nowrap",
                  )}
                >
                  <div
                    className={classNames(
                      "flex items-center gap-2 text-sm font-normal text-muted",
                    )}
                  >
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext(),
                    )}
                  </div>
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr
              key={row.id}
              className={classNames("hover:bg-light-foreground")}
            >
              {row.getVisibleCells().map((cell) => (
                <td
                  key={cell.id}
                  className={classNames(
                    "w-fit border-b px-5 py-2.5",
                    "max-w-40 text-sm font-normal",
                    { "bg-light-foreground": row.getIsSelected() },
                  )}
                >
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
