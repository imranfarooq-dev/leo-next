import { create } from "zustand";
import {
  NoteSearchByDocument,
  SearchDocumentAndList,
  TranscriptSearchByDocument,
} from "@/types/dashboard/search";
import { SearchMode } from "@/shared/constants";

interface SearchState {
  isLoading: boolean;
  searchValue: string;
  searchMode: SearchMode;
  selectedDocument: string | null;
  resultsDocumentAndList: SearchDocumentAndList[];
  resultsTranscript: TranscriptSearchByDocument[];
  resultsNote: NoteSearchByDocument[];
  setLoading: (isLoading: boolean) => void;
  setSearchValue: (searchValue: string) => void;
  setSearchMode: (searchMode: SearchMode) => void;
  setSelectedDocument: (selectedDocument: string | null) => void;
  setResultsDocumentAndList: (
    resultsDocumentAndList: SearchDocumentAndList[],
  ) => void;
  setResultsTranscript: (
    resultsTranscript: TranscriptSearchByDocument[],
  ) => void;
  setResultsNote: (resultsNote: NoteSearchByDocument[]) => void;
  resetSearch: () => void;
}

export const useSearchStore = create<SearchState>((set) => ({
  isLoading: false,
  searchValue: "",
  searchMode: SearchMode.Item,
  selectedDocument: null,
  resultsDocumentAndList: [],
  resultsTranscript: [],
  resultsNote: [],
  setLoading: (isLoading: boolean) => set({ isLoading }),
  setSearchValue: (searchValue: string) => set({ searchValue }),
  setSearchMode: (searchMode: SearchMode) => set({ searchMode }),
  setSelectedDocument: (selectedDocument: string | null) =>
    set({ selectedDocument }),
  setResultsDocumentAndList: (
    resultsDocumentAndList: SearchDocumentAndList[],
  ) => set({ resultsDocumentAndList }),
  setResultsTranscript: (resultsTranscript: TranscriptSearchByDocument[]) =>
    set({ resultsTranscript }),
  setResultsNote: (resultsNote: NoteSearchByDocument[]) => set({ resultsNote }),
  resetSearch: () =>
    set({
      isLoading: false,
      searchValue: "",
      searchMode: SearchMode.Item,
      selectedDocument: null,
      resultsDocumentAndList: [],
      resultsTranscript: [],
      resultsNote: [],
    }),
}));
