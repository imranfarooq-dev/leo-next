import classNames from "classnames";
import Image from "next/image";
import MutedChevronLeft from "@/assets/icon/muted-chevron-left.svg";
import More from "@/assets/icon/more.svg";
import {
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  useMemo,
} from "react";
import { Table } from "@tanstack/react-table";
import { DocumentSummary } from "@/types/dashboard";
import { Button } from "@/components/ui/Button";

type Props = {
  table: Table<DocumentSummary>;
};

const ellipsisIcon = <Image src={More} alt={"more-icon"} unoptimized={true} />;

export const TablePageNavigator: FunctionComponent<
  PropsWithChildren<Props>
> = ({ table }) => {
  const handleNextPage = useCallback(() => {
    table.nextPage();
  }, [table]);

  const handlePreviousPage = useCallback(() => {
    table.previousPage();
  }, [table]);

  const pageNumbers = useMemo(() => {
    const pages = [];
    const currentPage = table.getState().pagination.pageIndex + 1;
    const totalPages = table.getPageCount();

    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, currentPage + 2);

    if (startPage > 1) {
      pages.push(1);
      if (startPage > 2) {
        pages.push(ellipsisIcon);
      }
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        pages.push(ellipsisIcon);
      }
      pages.push(totalPages);
    }

    return pages;
  }, [table, table.getState().pagination]);
  return (
    <div
      className={classNames("flex gap-2", {
        hidden: table.getPageCount() <= 1,
      })}
    >
      <Button
        disabled={!table.getCanPreviousPage()}
        variant={"icon"}
        onClick={handlePreviousPage}
        className={classNames(
          "flex min-h-9 min-w-9 cursor-pointer items-center justify-center rounded-lg font-bold text-muted",
          " hover:bg-light-foreground ",
        )}
      >
        <Image
          src={MutedChevronLeft}
          alt={"muted-chevron-left-icon"}
          unoptimized={true}
        />
      </Button>
      {pageNumbers.map((pageNumber, index) =>
        pageNumber === ellipsisIcon ? (
          <div
            key={index}
            className={classNames(
              "flex size-9 cursor-default items-center justify-center font-bold text-muted",
            )}
          >
            ...
          </div>
        ) : (
          <div
            key={index}
            onClick={() => table.setPageIndex((pageNumber as number) - 1)}
            className={classNames(
              "flex size-9 cursor-pointer items-center justify-center font-bold text-muted hover:bg-light-foreground",
              {
                "border-b-2 border-light-subtle bg-light-foreground":
                  pageNumber === table.getState().pagination.pageIndex + 1,
              },
            )}
          >
            {pageNumber}
          </div>
        ),
      )}
      <Button
        disabled={!table.getCanNextPage()}
        variant={"icon"}
        className={classNames(
          "flex size-9 cursor-pointer items-center justify-center rounded-lg font-bold text-muted hover:bg-light-foreground",
        )}
        onClick={handleNextPage}
      >
        <Image
          src={MutedChevronLeft}
          alt={"muted-chevron-left-icon"}
          className={classNames("rotate-180")}
          unoptimized={true}
        />
      </Button>
    </div>
  );
};
