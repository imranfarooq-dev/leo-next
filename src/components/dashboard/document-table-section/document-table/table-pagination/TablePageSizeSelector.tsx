import classNames from "classnames";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import Image from "next/image";
import BlackChevronDown from "@/assets/icon/black-chevron-down.svg";
import { FunctionComponent, PropsWithChildren, useState } from "react";
import { Table } from "@tanstack/react-table";
import { DocumentSummary } from "@/types/dashboard";

const pageSizes: number[] = [5, 10, 20, 30, 40, 50];

type Props = {
  table: Table<DocumentSummary>;
};

export const TablePageSizeSelector: FunctionComponent<
  PropsWithChildren<Props>
> = ({ table }) => {
  const [isPageSizeDropdownOpen, setPageSizeDropdownOpen] =
    useState<boolean>(false);

  return (
    <div className={classNames("flex items-center")}>
      <p className={classNames("text-sm font-normal text-muted")}>
        Lines per page
      </p>
      <DropdownMenu.Root onOpenChange={setPageSizeDropdownOpen}>
        <DropdownMenu.Trigger asChild>
          <div
            className={classNames(
              "flex cursor-pointer items-center gap-1 px-2 py-2.5",
            )}
          >
            <p className={classNames("text-sm font-normal text-black")}>
              {table.getState().pagination.pageSize}
            </p>
            <Image
              src={BlackChevronDown}
              alt={"chevron-down"}
              className={classNames("transition-transform duration-200", {
                "rotate-180": isPageSizeDropdownOpen,
              })}
              unoptimized={true}
            />
          </div>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            sideOffset={2}
            className={classNames(
              "flex flex-col gap-1 rounded-lg bg-white p-1 shadow-lg focus:outline-none",
            )}
            align={"end"}
          >
            {pageSizes.map((pageSize) => (
              <DropdownMenu.Item
                key={pageSize}
                onClick={() => table.setPageSize(pageSize)}
                className={classNames(
                  "flex cursor-pointer items-center justify-between gap-2 rounded-md px-3 py-1.5 hover:bg-light-foreground focus:outline-none",
                  {
                    "bg-light-foreground":
                      pageSize === table.getState().pagination.pageSize,
                  },
                )}
              >
                {pageSize}
              </DropdownMenu.Item>
            ))}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    </div>
  );
};
