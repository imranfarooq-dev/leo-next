import { FunctionComponent, PropsWithChildren } from "react";
import classNames from "classnames";
import { useSearchContext } from "@/contexts/useSearchContext";
import { SearchModeSelector } from "@/components/search/SearchModeSelector";
import { ItemSection } from "@/components/search/item-section/ItemSection";
import { SearchMode } from "@/shared/constants";
import { TranscriptNoteSection } from "@/components/search/transcript-note-section";

type Props = {};

export const SearchView: FunctionComponent<PropsWithChildren<Props>> = () => {
  const {
    state: { searchMode },
  } = useSearchContext();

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
