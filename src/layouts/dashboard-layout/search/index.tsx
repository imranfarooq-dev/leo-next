import {
  ChangeEvent,
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  useEffect,
  useMemo,
} from "react";
import classNames from "classnames";
import Image from "next/image";
import Search from "@/assets/icon/search.svg";
import { useAuth } from "@clerk/nextjs";
import { search } from "@/services/search-service";
import { useDebounce } from "use-debounce";
import { useRouter } from "next/router";
import { ROUTES } from "@/shared/routes";
import { SearchAction } from "@/contexts/actions";
import { useSearchContext } from "@/contexts/useSearchContext";
import { SearchDropdown } from "@/components/search/search-dropdown";
import { SearchMode } from "@/shared/constants";

type Props = {};

export const SearchInput: FunctionComponent<PropsWithChildren<Props>> = () => {
  const { getToken } = useAuth();
  const router = useRouter();
  const {
    state: { isLoading, searchValue, searchMode, searchedResults },
    dispatch,
  } = useSearchContext();

  const isSearchPage = useMemo(
    () => router.pathname === ROUTES.search,
    [router.pathname],
  );
  const showDropdown = useMemo(
    () =>
      isLoading || (searchValue && (searchedResults.length > 0 || !isLoading)),
    [isLoading, searchValue, searchedResults.length],
  );
  const [searchQuery] = useDebounce(searchValue, 500);

  const fetchSearchResult = useCallback(
    async (value: string) => {
      if (!value) {
        dispatch({ type: SearchAction.SetSearchResults, payload: [] });
        return;
      }

      try {
        dispatch({ type: SearchAction.SetLoading, payload: true });
        const token = await getToken();
        if (!token) {
          dispatch({ type: SearchAction.SetSearchResults, payload: [] });
          return;
        }

        const searchResults = await search(token, {
          search_keyword: value,
          search_mode: isSearchPage ? searchMode : SearchMode.Item,
        });

        dispatch({
          type: SearchAction.SetSearchResults,
          payload: searchResults.length ? searchResults : [],
        });
      } catch (error) {
        console.error(error);
      } finally {
        dispatch({ type: SearchAction.SetLoading, payload: false });
      }
    },
    [dispatch, getToken, isSearchPage, searchMode],
  );

  const handleSearchChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const newValue = event.target.value;
      dispatch({ type: SearchAction.SetSearchValue, payload: newValue });
    },
    [dispatch],
  );

  const handleKeyPress = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === "Enter") {
        router.push(ROUTES.search);
      }
    },
    [router],
  );

  useEffect(() => {
    const abortController = new AbortController();
    fetchSearchResult(searchQuery);

    return () => {
      abortController.abort();
    };
  }, [fetchSearchResult, searchQuery]);

  return (
    <div className={classNames("relative flex w-full max-w-136 items-center")}>
      <input
        type="text"
        id="search"
        value={searchValue}
        autoComplete={"off"}
        onKeyDown={handleKeyPress}
        onChange={handleSearchChange}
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
      {!isSearchPage && showDropdown && <SearchDropdown />}
    </div>
  );
};
