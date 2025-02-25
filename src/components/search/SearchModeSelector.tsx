import { FunctionComponent, useCallback } from "react";
import classNames from "classnames";
import { SearchMode } from "@/shared/constants";
import { useSearchStore } from "@/stores/useSearchStore";

type Props = {};

const searchModeTabs = [
  { label: "Items & lists", value: SearchMode.Item },
  { label: "Transcripts", value: SearchMode.Transcript },
  { label: "Notes", value: SearchMode.Note },
];

export const SearchModeSelector: FunctionComponent<Props> = () => {
  const {
    searchMode,
    resultsDocumentAndList,
    resultsTranscript,
    resultsNote,
    setSearchMode,
  } = useSearchStore();

  const handleSearchModeChange = useCallback(
    (searchMode: SearchMode) => {
      setSearchMode(searchMode);
    },
    [setSearchMode],
  );
  return (
    <div className={classNames("flex h-fit gap-6 border-b text-sm")}>
      {searchModeTabs.map((item) => (
        <div
          key={item.value}
          onClick={() => handleSearchModeChange(item.value)}
          className={classNames("flex cursor-pointer gap-3 py-3", {
            "border-b-2 border-primary font-bold text-primary transition":
              searchMode === item.value,
          })}
        >
          <p>{item.label}</p>
          <p
            className={classNames(
              "rounded bg-light-secondary px-1 py-0.5 text-muted-subtle",
            )}
          >
            {item.value === SearchMode.Item
              ? resultsDocumentAndList.length
              : item.value === SearchMode.Transcript
                ? resultsTranscript.reduce(
                    (sum, item) => sum + (item.images?.length || 0),
                    0,
                  )
                : resultsNote.reduce(
                    (sum, item) => sum + (item.images?.length || 0),
                    0,
                  )}
          </p>
        </div>
      ))}
    </div>
  );
};
