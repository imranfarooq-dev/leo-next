import {
  NoteSearch,
  SearchDocumentAndList,
  TranscriptSearch,
} from "@/types/dashboard/search";
import { SearchAction } from "@/contexts/actions";
import { SearchMode } from "@/shared/constants";
import {
  createContext,
  Dispatch,
  FunctionComponent,
  PropsWithChildren,
  useContext,
  useReducer,
} from "react";

type SearchState = {
  isLoading: boolean;
  searchValue: string;
  selectedDocument: string | null;
  searchedResults: SearchDocumentAndList[] | TranscriptSearch[] | NoteSearch[];
  searchMode: SearchMode;
};

type Action =
  | { type: SearchAction.SetLoading; payload: boolean }
  | { type: SearchAction.SetSearchValue; payload: string }
  | { type: SearchAction.SetSelectedDocument; payload: string | null }
  | {
      type: SearchAction.SetSearchResults;
      payload: SearchDocumentAndList[] | TranscriptSearch[] | NoteSearch[];
    }
  | { type: SearchAction.SetSearchMode; payload: SearchMode }
  | { type: SearchAction.ResetSearch };

const defaultState: SearchState = {
  isLoading: false,
  searchValue: "",
  selectedDocument: null,
  searchedResults: [],
  searchMode: SearchMode.Item,
};

export const SearchContext = createContext<{
  state: SearchState;
  dispatch: Dispatch<Action>;
}>({ state: defaultState, dispatch: () => null });

const SearchReducer = (state: SearchState, action: Action): SearchState => {
  switch (action.type) {
    case SearchAction.SetLoading:
      return { ...state, isLoading: action.payload };
    case SearchAction.SetSearchValue:
      return { ...state, searchValue: action.payload };
    case SearchAction.SetSelectedDocument:
      return { ...state, selectedDocument: action.payload };
    case SearchAction.SetSearchResults:
      return { ...state, searchedResults: action.payload };
    case SearchAction.SetSearchMode:
      return { ...state, searchMode: action.payload };
    case SearchAction.ResetSearch:
      return defaultState;
    default:
      return state;
  }
};

export const SearchProvider: FunctionComponent<PropsWithChildren> = ({
  children,
}) => {
  const [state, dispatch] = useReducer(SearchReducer, defaultState);
  return (
    <SearchContext.Provider value={{ state, dispatch }}>
      {children}
    </SearchContext.Provider>
  );
};

export const useSearchContext = () => {
  const safeContext = useContext(SearchContext);
  if (!safeContext) {
    throw new Error("useSearchContext must be used within a SearchProvider");
  }

  return safeContext;
};
