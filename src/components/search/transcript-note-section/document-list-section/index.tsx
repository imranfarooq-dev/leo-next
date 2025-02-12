import classNames from "classnames";
import { FunctionComponent, useCallback, useMemo } from "react";
import { DocumentListItem } from "@/components/search/transcript-note-section/document-list-section/DocumentListItem";
import { TranscriptSearch } from "@/types/dashboard/search";
import { Skeleton } from "@/components/ui/Skeleton";
import { useSearchStore } from "@/stores/useSearchStore";

type Props = {};

export const DocumentList: FunctionComponent<Props> = () => {
  const {
    isLoading,
    resultsTranscript,
    selectedDocument,
    setSelectedDocument,
  } = useSearchStore();

  const documents = useMemo(
    () =>
      (resultsTranscript as TranscriptSearch[]).map(
        (result: TranscriptSearch) => ({
          id: result?.id,
          document_name: result?.document_name,
          count: result?.images?.length,
        }),
      ),
    [resultsTranscript],
  );

  const handleDocumentClick = useCallback(
    (documentId: string) => {
      setSelectedDocument(documentId);
    },
    [setSelectedDocument],
  );

  return (
    <div
      className={classNames(
        "col-span-1 flex h-fit flex-col gap-2 overflow-y-auto bg-white p-2",
      )}
    >
      {isLoading ? (
        <div className={classNames("flex flex-col gap-3")}>
          <Skeleton className={classNames("h-10")} />
          <Skeleton className={classNames("h-10")} />
          <Skeleton className={classNames("h-10")} />
        </div>
      ) : (
        documents.map((document) => (
          <DocumentListItem
            key={document.id}
            isSelected={selectedDocument === document.id}
            label={document.document_name}
            count={document.count}
            handleClick={() => handleDocumentClick(document.id)}
          />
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
