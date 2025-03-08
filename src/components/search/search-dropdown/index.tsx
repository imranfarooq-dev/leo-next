import { FunctionComponent, PropsWithChildren } from "react";
import classNames from "classnames";
import { SearchDocumentAndList } from "@/types/dashboard/search";
import { ItemList } from "@/components/search/search-dropdown/ItemList";
import { useSearchStore } from "@/stores/useSearchStore";

type Props = {};

export const SearchDropdown: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  const { isLoading, resultsDocumentAndList } = useSearchStore();

  return (
    <div
      className={classNames(
        "absolute left-0 right-0 top-full z-50 mt-1 flex max-h-80 flex-col gap-2 overflow-y-auto rounded-lg border bg-white p-4 shadow-lg",
      )}
    >
      <div
        className={classNames(
          "border-b pb-2 text-center text-sm text-gray-500",
        )}
      >
        Press enter to search everything
      </div>

      {isLoading && (
        <div
          className={classNames(
            "flex h-72 flex-col items-center justify-center text-center text-sm",
          )}
        >
          <div
            className={classNames(
              "size-10 animate-spin rounded-full border-4 border-light-tertiary border-t-primary",
            )}
          />
          <p className={classNames("mt-2 text-sm font-medium")}>Searching</p>
        </div>
      )}
      {!isLoading &&
        !!resultsDocumentAndList.length &&
        resultsDocumentAndList.map((item: SearchDocumentAndList) => (
          <ItemList key={item.id} item={item} />
        ))}
      {!isLoading && !resultsDocumentAndList.length && (
        <div className={classNames("text-center text-sm text-gray-500")}>
          No results found
        </div>
      )}
    </div>
  );
};
