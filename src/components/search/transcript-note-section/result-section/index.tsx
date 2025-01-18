import { FunctionComponent, PropsWithChildren, useMemo } from "react";
import classNames from "classnames";
import { ResultCard } from "@/components/search/transcript-note-section/result-section/ResultCard";
import { useSearchContext } from "@/contexts/useSearchContext";
import { NoteSearch, TranscriptSearch } from "@/types/dashboard/search";
import { Skeleton } from "@/components/ui/Skeleton";

type Props = {};

export const ResultSection: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  const {
    state: { searchedResults, selectedDocument, isLoading },
  } = useSearchContext();

  const document = useMemo(
    () =>
      (searchedResults as TranscriptSearch[] | NoteSearch[]).find(
        (result) => result.id === selectedDocument,
      ),
    [selectedDocument, searchedResults],
  );

  const selectedDocumentResult = useMemo(() => {
    if (!document) return [];

    return document.images;
  }, [document]);

  return (
    <div
      className={classNames("col-span-2 flex flex-col gap-3 overflow-y-auto")}
    >
      {isLoading ? (
        <div className={classNames("flex flex-col gap-3")}>
          <Skeleton className={classNames("h-30")} />
          <Skeleton className={classNames("h-30")} />
          <Skeleton className={classNames("h-30")} />
        </div>
      ) : (
        selectedDocumentResult.map((result) => (
          <ResultCard key={result.id} image={result} document={document} />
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
