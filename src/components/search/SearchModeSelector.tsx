import { FunctionComponent, useCallback } from "react";
import classNames from "classnames";
import { SearchMode } from "@/shared/constants";
import { useSearchStore } from "@/stores/useSearchStore";

type Props = {};

const searchModeTabs = [
  { label: "Items", value: SearchMode.Item },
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
    setResultsDocumentAndList,
    setResultsTranscript,
    setResultsNote,
  } = useSearchStore();

  const handleSearchModeChange = useCallback(
    (searchMode: SearchMode) => {
      setResultsDocumentAndList([]);
      setResultsTranscript([]);
      setResultsNote([]);
      setSearchMode(searchMode);
    },
    [
      setResultsDocumentAndList,
      setResultsTranscript,
      setResultsNote,
      setSearchMode,
    ],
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
            {searchMode === item.value
              ? resultsDocumentAndList.length +
                resultsTranscript.length +
                resultsNote.length
              : 0}
          </p>
        </div>
      ))}
    </div>
  );
};
