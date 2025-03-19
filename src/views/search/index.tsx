import { FunctionComponent, PropsWithChildren, useEffect } from "react";
import classNames from "classnames";
import { SearchModeSelector } from "@/components/search/SearchModeSelector";
import { ItemSection } from "@/components/search/item-section/ItemSection";
import { SearchMode } from "@/shared/constants";
import { TranscriptNoteSection } from "@/components/search/transcript-note-section";
import { useSearchStore } from "@/stores/useSearchStore";

type Props = {};

export const SearchView: FunctionComponent<PropsWithChildren<Props>> = () => {
  const { searchMode, setWasSearchPageVisited } = useSearchStore();

  useEffect(() => {
    setWasSearchPageVisited(true);
  }, [setWasSearchPageVisited]);

  return (
    <div
      className={classNames(
        "flex h-[calc(100vh-95px)] flex-col gap-14 bg-light-accent px-64 pb-12 pt-4",
      )}
    >
      <SearchModeSelector />
      {searchMode === SearchMode.Item && <ItemSection />}
      {(searchMode === SearchMode.Transcript ||
        searchMode === SearchMode.Note) && <TranscriptNoteSection />}
    </div>
  );
};
