import classNames from "classnames";
import { FunctionComponent, PropsWithChildren, useEffect } from "react";
import { DocumentList } from "@/components/search/transcript-note-section/document-list-section";
import { ResultSection } from "@/components/search/transcript-note-section/result-section";
import {
  NoteSearchByDocument,
  TranscriptSearchByDocument,
} from "@/types/dashboard/search";
import { useSearchStore } from "@/stores/useSearchStore";

type Props = {};

export const TranscriptNoteSection: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  const { resultsTranscript, resultsNote, setSelectedDocument } =
    useSearchStore();

  useEffect(() => {
    if (!resultsTranscript.length && !resultsNote.length) {
      return;
    }

    const firstDocument: TranscriptSearchByDocument | NoteSearchByDocument =
      resultsTranscript[0] || resultsNote[0];
    setSelectedDocument(firstDocument.document_id);
  }, [setSelectedDocument, resultsTranscript, resultsNote]);
  return (
    <div className={classNames("grid grid-cols-3 gap-5 overflow-hidden")}>
      <DocumentList />
      <ResultSection />
    </div>
  );
};
