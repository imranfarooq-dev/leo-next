import classNames from "classnames";
import { FunctionComponent, PropsWithChildren, useEffect } from "react";
import { DocumentList } from "@/components/search/transcript-note-section/document-list-section";
import { ResultSection } from "@/components/search/transcript-note-section/result-section";
import { useSearchContext } from "@/contexts/useSearchContext";
import { SearchAction } from "@/contexts/actions";
import { NoteSearch, TranscriptSearch } from "@/types/dashboard/search";

type Props = {};

export const TranscriptNoteSection: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  const {
    state: { searchedResults },
    dispatch,
  } = useSearchContext();

  useEffect(() => {
    if (!searchedResults.length) {
      return;
    }

    const firstDocument: TranscriptSearch | NoteSearch = searchedResults[0] as
      | TranscriptSearch
      | NoteSearch;

    dispatch({
      type: SearchAction.SetSelectedDocument,
      payload: firstDocument.id,
    });
  }, [dispatch, searchedResults]);
  return (
    <div className={classNames("grid grid-cols-3 gap-5 overflow-hidden")}>
      <DocumentList />
      <ResultSection />
    </div>
  );
};
