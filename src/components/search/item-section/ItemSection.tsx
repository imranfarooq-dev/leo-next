import { FunctionComponent, PropsWithChildren } from "react";
import classNames from "classnames";
import { Skeleton } from "@/components/ui/Skeleton";
import { ItemList } from "@/components/search/search-dropdown/ItemList";
import { useSearchContext } from "@/contexts/useSearchContext";
import { SearchDocumentAndList } from "@/types/dashboard/search";

type Props = {};

export const ItemSection: FunctionComponent<PropsWithChildren<Props>> = () => {
  const {
    state: { isLoading, searchedResults },
  } = useSearchContext();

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
        (searchedResults as SearchDocumentAndList[]).map((result) => (
          <ItemList key={result.id} item={result} />
        ))
      )}
      {!isLoading && !searchedResults.length && (
        <div className={classNames("text-center text-sm text-gray-500")}>
          No results found
        </div>
      )}
    </div>
  );
};
