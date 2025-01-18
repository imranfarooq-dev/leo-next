import { SearchView } from "@/views/search";
import { NextPageWithLayout } from "@/pages/_app";
import { ReactElement } from "react";
import { DashboardLayout } from "@/layouts/dashboard-layout";
import { DashboardLayoutPage } from "@/shared/constants";
import Head from "next/head";

export const Search: NextPageWithLayout = () => {
  return (
    <div>
      <Head>
        <title>Search | LEO</title>
      </Head>
      <SearchView />;
    </div>
  );
};

Search.getLayout = function getLayout(page: ReactElement) {
  return (
    <DashboardLayout page={DashboardLayoutPage.Search}>{page}</DashboardLayout>
  );
};

export default Search;
