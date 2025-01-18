import { FunctionComponent, useCallback } from "react";
import classNames from "classnames";
import { useSearchContext } from "@/contexts/useSearchContext";
import { SearchMode } from "@/shared/constants";
import { SearchAction } from "@/contexts/actions";

type Props = {};

const searchModeTabs = [
  { label: "Items", value: SearchMode.Item },
  { label: "Transcripts", value: SearchMode.Transcript },
  { label: "Notes", value: SearchMode.Note },
];

export const SearchModeSelector: FunctionComponent<Props> = () => {
  const {
    state: { searchMode, searchedResults },
    dispatch,
  } = useSearchContext();

  const handleSearchModeChange = useCallback(
    (searchMode: SearchMode) => {
      dispatch({ type: SearchAction.SetSearchResults, payload: [] });
      dispatch({ type: SearchAction.SetSearchMode, payload: searchMode });
    },
    [dispatch],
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
            {searchMode === item.value ? searchedResults.length : 0}
          </p>
        </div>
      ))}
    </div>
  );
};
