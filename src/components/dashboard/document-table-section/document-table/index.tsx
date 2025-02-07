import classNames from "classnames";
import {
  FunctionComponent,
  MutableRefObject,
  PropsWithChildren,
  useCallback,
  useMemo,
} from "react";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  OnChangeFn,
  PaginationState,
  RowSelectionState,
  Table,
  useReactTable,
} from "@tanstack/react-table";
import Sort from "@/assets/icon/sort.svg";
import { Document, DocumentSummary } from "@/types/dashboard";
import Image from "next/image";
import { Checkbox } from "@/components/ui/Checkbox";
import { TableActionButton } from "@/components/dashboard/document-table-section/document-table/TableActionButton";
import { TableTitle } from "@/components/dashboard/document-table-section/document-table/TableTitle";
import { useTableContext } from "@/contexts/useTableContext";
import { TableAction } from "@/contexts/actions";
import { formatDate } from "@/shared/utils";
import {
  TablePageNavigator,
  TablePageSizeSelector,
} from "@/components/dashboard/document-table-section/document-table/table-pagination";
import { useRouter } from "next/router";
import { ROUTES } from "@/shared/routes";
import { TranscriptionBar } from "@/components/dashboard/document-table-section/document-table/TranscriptionBar";
import { useLocalStorage } from "usehooks-ts";
import { LocalStorageKey } from "@/shared/constants";
import { useDocumentStore } from "@/stores/useDocumentStore";
import { fetchDocumentById } from "@/services/document-service";
import { useAuth } from "@clerk/nextjs";

type Props = {
  tableRef: MutableRefObject<Table<DocumentSummary> | null>;
};

const columnHelper = createColumnHelper<DocumentSummary>();

const columns = [
  columnHelper.display({
    id: "select",
    size: 40,
    header: ({ table }) => (
      <Checkbox
        checked={table.getIsAllRowsSelected()}
        onChange={table.getToggleAllPageRowsSelectedHandler()}
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onClick={(event) => event.stopPropagation()}
        onChange={row.getToggleSelectedHandler()}
      />
    ),
  }),
  columnHelper.accessor("document_name", {
    header: "Title",
    cell: (info) => (
      <TableTitle
        label={info.getValue()}
        imgSrc={info.row.original?.thumbnail_url ?? undefined}
      />
    ),
  }),
  columnHelper.accessor(
    (row) => ({
      number_of_images_draft: row.number_of_images_draft,
      number_of_images_transcribed: row.number_of_images_transcribed,
      number_of_images_finalised: row.number_of_images_finalised,
    }),
    {
      id: "transcription",
      header: "Transcription",
      cell: (info) => <TranscriptionBar info={info} />,
    },
  ),
  columnHelper.accessor("creator_name", {
    header: "Creator",
    cell: (info) => (
      <p
        className={classNames(
          "overflow-hidden text-ellipsis whitespace-nowrap",
        )}
      >
        {info.getValue() ?? "-"}
      </p>
    ),
  }),
  columnHelper.accessor("date", {
    header: "Date created",
    cell: (info) => (
      <p
        className={classNames(
          "overflow-hidden text-ellipsis whitespace-nowrap",
        )}
      >
        {info.getValue() ?? new Date().toDateString() ?? "-"}
      </p>
    ),
  }),
  columnHelper.accessor("identifier", {
    header: "Identifier",
    cell: (info) => (
      <p
        className={classNames(
          "overflow-hidden text-ellipsis whitespace-nowrap",
        )}
      >
        {info.getValue() ?? "-"}
      </p>
    ),
  }),
  columnHelper.accessor("created_at", {
    header: "Date added",
    cell: (info) => (
      <p
        className={classNames(
          "overflow-hidden text-ellipsis whitespace-nowrap",
        )}
      >
        {info.getValue() ? formatDate(info.getValue()!) : "-"}
      </p>
    ),
  }),
  columnHelper.accessor("updated_at", {
    header: "Date modified",
    cell: (info) => (
      <p
        className={classNames(
          "overflow-hidden text-ellipsis whitespace-nowrap",
        )}
      >
        {info.getValue() ? formatDate(info.getValue()!) : "-"}
      </p>
    ),
  }),
  columnHelper.accessor(
    (row) => ({
      number_of_images_draft: row.number_of_images_draft,
      number_of_images_transcribed: row.number_of_images_transcribed,
      number_of_images_finalised: row.number_of_images_finalised,
    }),
    {
      header: "Images",
      cell: (info) => (
        <p
          className={classNames(
            "overflow-hidden text-ellipsis whitespace-nowrap",
          )}
        >
          {info.getValue().number_of_images_draft +
            info.getValue().number_of_images_transcribed +
            info.getValue().number_of_images_finalised}
        </p>
      ),
    },
  ),
  columnHelper.display({
    id: "action",
    size: 60,
    cell: ({ row }) => <TableActionButton data={row.original} />,
  }),
];

export const DocumentTable: FunctionComponent<PropsWithChildren<Props>> = ({
  tableRef,
}) => {
  const [storedColumnSize, setColumnSize] = useLocalStorage(
    LocalStorageKey.DocumentColumnSize,
    {},
  );

  const {
    documentSummaries,
    setShowDocumentMetadata,
    showDocumentMetadata,
    setSelectedImageId,
  } = useDocumentStore();

  const {
    state: { selectedDocuments, pagination, documentCount },
    dispatch: tableDispatch,
  } = useTableContext();

  const router = useRouter();
  const { getToken } = useAuth();

  const handleRowSelection: OnChangeFn<RowSelectionState> = useCallback(
    (updaterOrValue) => {
      const newSelection =
        typeof updaterOrValue === "function"
          ? updaterOrValue(selectedDocuments)
          : updaterOrValue;

      tableDispatch({
        type: TableAction.SetSelectedDocuments,
        payload: newSelection,
      });
    },
    [selectedDocuments, tableDispatch],
  );

  const handleRowClick = useCallback(
    async (document: DocumentSummary) => {
      const token = await getToken();
      if (!token) return;

      const fullDocument: Document | undefined = await fetchDocumentById(
        token,
        document.id,
      );
      if (!fullDocument) return;

      if (showDocumentMetadata?.id !== document.id) {
        setShowDocumentMetadata(fullDocument);
        return;
      }

      setSelectedImageId(fullDocument.images[0]?.id ?? null);
      router.push(`${ROUTES.document}/${showDocumentMetadata?.id}`);
    },
    [setShowDocumentMetadata, setSelectedImageId, router, showDocumentMetadata],
  );

  const handlePagination: OnChangeFn<PaginationState> = useCallback(
    (updaterOrValue) => {
      const newPagination =
        typeof updaterOrValue === "function"
          ? updaterOrValue(pagination)
          : updaterOrValue;

      tableDispatch({
        type: TableAction.SetPagination,
        payload: newPagination,
      });
    },
    [tableDispatch, pagination],
  );

  const table: Table<DocumentSummary> = useReactTable({
    columns,
    data: documentSummaries,
    rowCount: documentCount,
    state: {
      pagination,
      rowSelection: selectedDocuments,
      columnSizing: storedColumnSize,
    },
    defaultColumn: {
      minSize: 40,
      maxSize: 400,
    },
    enableRowSelection: true,
    manualPagination: true,
    onPaginationChange: handlePagination,
    onRowSelectionChange: handleRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    columnResizeMode: "onChange",
    onColumnSizingChange: (updater) => {
      const newSizes =
        typeof updater === "function" ? updater(storedColumnSize) : updater;
      setColumnSize(newSizes);
    },
  });
  tableRef.current = table;

  const columnSizeVars = useMemo(() => {
    const headers = table.getFlatHeaders();
    const colSizes: { [key: string]: number } = {};
    for (let i = 0; i < headers.length; i++) {
      const header = headers[i]!;
      colSizes[`--header-${header.id}-size`] = header.getSize();
      colSizes[`--col-${header.column.id}-size`] = header.column.getSize();
    }
    return colSizes;
  }, [table, table.getState().columnSizingInfo, table.getState().columnSizing]);

  return (
    <div className={classNames("flex w-fit flex-col gap-6")}>
      <div className={classNames("container")}>
        <div className={classNames("w-full overflow-auto rounded-lg border")}>
          <table
            className={classNames("w-full border-collapse")}
            style={{ ...columnSizeVars }}
          >
            <thead
              className={classNames(
                "sticky top-0 overflow-hidden border-b bg-white shadow-sm",
              )}
            >
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map((header, index) => (
                    <th
                      key={`${header.id}-${index}`}
                      onClick={header.column.getToggleSortingHandler()}
                      style={{
                        width: `calc(var(--header-${header?.id}-size) * 1px)`,
                      }}
                      className={classNames(
                        "relative w-fit px-2 py-3",
                        "first:pl-3 first:pr-1 last:pr-3",
                        "overflow-hidden text-ellipsis whitespace-nowrap",
                      )}
                    >
                      <div
                        className={classNames(
                          "flex items-center gap-2 text-sm font-normal text-muted",
                          {
                            "cursor-pointer": header.column.getCanSort(),
                          },
                        )}
                      >
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                        {header.column.getCanSort() && (
                          <Image
                            src={Sort}
                            alt={"sort-icon"}
                            unoptimized={true}
                          />
                        )}
                      </div>
                      <div
                        onDoubleClick={() => header.column.resetSize()}
                        onMouseDown={header.getResizeHandler()}
                        onTouchStart={header.getResizeHandler()}
                        className={classNames(
                          "absolute right-0 top-0 h-full w-2.5 cursor-col-resize self-end border-r-2 border-transparent hover:border-muted active:border-primary",
                        )}
                      />
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className={classNames("overflow-y-auto")}>
              {table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  onClick={() => handleRowClick(row.original)}
                  className={classNames(
                    "hover:cursor-pointer hover:bg-light-foreground",
                  )}
                >
                  {row.getVisibleCells().map((cell, index) => (
                    <td
                      key={`${cell.id}-${index}`}
                      style={{
                        width: `calc(var(--col-${cell.column.id}-size) * 1px)`,
                      }}
                      className={classNames(
                        "w-fit border-b px-2 py-2.5",
                        "first:pl-3 first:pr-1 last:pr-3",
                        "max-w-40 text-sm font-normal",
                        {
                          "bg-light-foreground":
                            row.getIsSelected() ||
                            showDocumentMetadata?.id === row.original.id,
                        },
                      )}
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className={classNames("grid grid-cols-3 items-center")}>
        <TablePageSizeSelector table={table} />
        <TablePageNavigator table={table} />
      </div>
    </div>
  );
};
