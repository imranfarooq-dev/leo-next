import {
  ChangeEvent,
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import classNames from "classnames";
import Image from "next/image";
import Search from "@/assets/icon/search.svg";
import { useAuth } from "@clerk/nextjs";
import { search } from "@/services/search-service";
import { useDebounce } from "use-debounce";
import { useRouter } from "next/router";
import { ROUTES } from "@/shared/routes";
import { SearchDropdown } from "@/components/search/search-dropdown";
import { useSearchStore } from "@/stores/useSearchStore";

type Props = {};

export const SearchInput: FunctionComponent<PropsWithChildren<Props>> = () => {
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const [isDropdownVisible, setIsDropdownVisible] = useState(false);
  const { getToken } = useAuth();
  const router = useRouter();

  const {
    isLoading,
    searchValue,
    resultsDocumentAndList,
    resultsTranscript,
    resultsNote,
    setLoading,
    setSearchValue,
    setResultsDocumentAndList,
    setResultsTranscript,
    setResultsNote,
  } = useSearchStore();

  // Add handler for input focus
  const handleFocus = useCallback(() => {
    if (searchValue) {
      setIsDropdownVisible(true);
    }
  }, [searchValue]);

  const isSearchPage = useMemo(
    () => router.pathname === ROUTES.search,
    [router.pathname],
  );
  const showDropdown = useMemo(
    () =>
      isDropdownVisible &&
      (isLoading ||
        (searchValue &&
          (resultsDocumentAndList.length +
            resultsTranscript.length +
            resultsNote.length >
            0 ||
            !isLoading))),
    [
      isDropdownVisible,
      isLoading,
      searchValue,
      resultsDocumentAndList.length,
      resultsTranscript.length,
      resultsNote.length,
    ],
  );
  const [searchQuery] = useDebounce(searchValue, 500);

  const fetchSearchResult = useCallback(
    async (value: string) => {
      if (!value) {
        setResultsDocumentAndList([]);
        setResultsTranscript([]);
        setResultsNote([]);
        return;
      }

      try {
        setLoading(true);
        const token = await getToken();
        if (!token) {
          setResultsDocumentAndList([]);
          setResultsTranscript([]);
          setResultsNote([]);
          return;
        }

        const searchResult = await search(token, { search_keyword: value });
        if (!searchResult) {
          setResultsDocumentAndList([]);
          setResultsTranscript([]);
          setResultsNote([]);
          return;
        }

        const {
          items: documentSearchResults,
          transcripts: transcriptSearchResults,
          notes: noteSearchResults,
        } = searchResult;

        setResultsDocumentAndList(
          documentSearchResults.length ? documentSearchResults : [],
        );
        setResultsTranscript(
          transcriptSearchResults.length ? transcriptSearchResults : [],
        );
        setResultsNote(noteSearchResults.length ? noteSearchResults : []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    },
    [
      getToken,
      setLoading,
      setResultsDocumentAndList,
      setResultsTranscript,
      setResultsNote,
    ],
  );

  const handleSearchChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const newValue = event.target.value;
      setSearchValue(newValue);
      setIsDropdownVisible(true);

      // Only update URL if we're on the search page
      if (router.pathname === ROUTES.search) {
        const params = new URLSearchParams(window.location.search);
        if (newValue) {
          params.set("q", newValue);
        } else {
          params.delete("q");
        }

        const newUrl = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ""}`;
        window.history.pushState({}, "", newUrl);
      }
    },
    [setSearchValue, router.pathname],
  );

  const handleKeyPress = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === "Enter") {
        const params = new URLSearchParams();
        if (searchValue) {
          params.set("q", searchValue);
        }
        router.push(
          `${ROUTES.search}${params.toString() ? `?${params.toString()}` : ""}`,
        );
      }
    },
    [router, searchValue],
  );

  const resetSearch = useCallback(() => {
    setSearchValue("");
    setResultsDocumentAndList([]);
    setResultsTranscript([]);
    setResultsNote([]);
  }, [
    setSearchValue,
    setResultsDocumentAndList,
    setResultsTranscript,
    setResultsNote,
  ]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setIsDropdownVisible(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const abortController = new AbortController();
    fetchSearchResult(searchQuery);

    return () => {
      abortController.abort();
    };
  }, [fetchSearchResult, searchQuery]);

  return (
    <div
      ref={searchContainerRef}
      className={classNames("relative flex w-full max-w-136 items-center")}
    >
      <input
        type="text"
        id="search"
        value={searchValue}
        autoComplete={"off"}
        onKeyDown={handleKeyPress}
        onChange={handleSearchChange}
        onFocus={handleFocus}
        className={classNames(
          "h-auto w-full overflow-hidden text-ellipsis whitespace-nowrap rounded-lg border px-3 py-2 pl-8 pr-2 text-sm outline-none focus:border-2 focus:border-primary",
        )}
        placeholder="Search items, transcripts and notes"
      />
      <div className={classNames("absolute inset-y-0 left-0 m-1 p-2")}>
        <Image
          src={Search}
          alt={"search-icon"}
          className={classNames("text-primary-500 size-4")}
          unoptimized={true}
        />
      </div>
      {!isSearchPage && showDropdown && (
        <SearchDropdown onResultClick={() => setIsDropdownVisible(false)} />
      )}
    </div>
  );
};
