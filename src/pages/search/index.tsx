import { SearchView } from "@/views/search";
import { NextPageWithLayout } from "@/pages/_app";
import { ReactElement, useEffect } from "react";
import { DashboardLayout } from "@/layouts/dashboard-layout";
import { DashboardLayoutPage } from "@/shared/constants";
import Head from "next/head";
import { useSearchStore } from "@/stores/useSearchStore";

export const Search: NextPageWithLayout = () => {
  const { setSearchValue } = useSearchStore();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const queryParam = params.get("q");
    if (queryParam) {
      setSearchValue(queryParam);
    }
  }, [setSearchValue]);

  return (
    <div>
      <Head>
        <title>Search | Leo</title>
        <link
          rel="icon"
          type="image/png"
          href="/favicon-96x96.png"
          sizes="96x96"
        />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="shortcut icon" href="/favicon.ico" />
        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href="/apple-touch-icon.png"
        />
        <meta name="apple-mobile-web-app-title" content="Leo" />
        <link rel="manifest" href="/site.webmanifest" />
      </Head>
      <SearchView />
    </div>
  );
};

Search.getLayout = function getLayout(page: ReactElement) {
  return (
    <DashboardLayout page={DashboardLayoutPage.Search}>{page}</DashboardLayout>
  );
};

export default Search;
