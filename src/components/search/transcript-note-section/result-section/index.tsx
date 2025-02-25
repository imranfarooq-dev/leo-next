import { FunctionComponent, PropsWithChildren, useMemo } from "react";
import classNames from "classnames";
import { ResultCard } from "@/components/search/transcript-note-section/result-section/ResultCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { useSearchStore } from "@/stores/useSearchStore";
import { SearchMode } from "@/shared/constants";

type Props = {};

export const ResultSection: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  const {
    resultsTranscript,
    resultsNote,
    selectedDocument,
    isLoading,
    searchMode,
  } = useSearchStore();

  const document = useMemo(
    () =>
      (searchMode === SearchMode.Transcript
        ? resultsTranscript
        : resultsNote
      ).find((result) => result.document_id === selectedDocument),
    [selectedDocument, resultsTranscript, resultsNote, searchMode],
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
      {!isLoading && !resultsTranscript.length && (
        <div className={classNames("text-center text-sm text-gray-500")}>
          No results found
        </div>
      )}
    </div>
  );
};
