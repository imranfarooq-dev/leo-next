import { FunctionComponent, PropsWithChildren, useCallback } from "react";
import classNames from "classnames";
import { Skeleton } from "@/components/ui/Skeleton";
import { ItemList } from "@/components/search/search-dropdown/ItemList";
import { useSearchStore } from "@/stores/useSearchStore";

type Props = {};

export const ItemSection: FunctionComponent<PropsWithChildren<Props>> = () => {
  const { isLoading, resultsDocumentAndList } = useSearchStore();

  const handleResultClick = useCallback(() => {
    // No-op - we don't need dropdown behavior on the search page
  }, []);

  return (
    <div
      className={classNames("overflow-y-auto rounded-lg border bg-white p-4")}
    >
      {isLoading ? (
        <div className={classNames("flex flex-col gap-3")}>
          <Skeleton className={classNames("h-10")} />
          <Skeleton className={classNames("h-10")} />
          <Skeleton className={classNames("h-10")} />
        </div>
      ) : (
        resultsDocumentAndList.map((result) => (
          <ItemList
            key={result.id}
            item={result}
            onResultClick={handleResultClick}
          />
        ))
      )}
      {!isLoading && !resultsDocumentAndList.length && (
        <div className={classNames("text-center text-sm text-gray-500")}>
          No results found
        </div>
      )}
    </div>
  );
};
