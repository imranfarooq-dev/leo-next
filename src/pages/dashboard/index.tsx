import { DashboardView } from "@/views/dashboard";
import { NextPageWithLayout } from "@/pages/_app";
import { ReactElement } from "react";
import { DashboardLayout } from "@/layouts/dashboard-layout";
import { DashboardLayoutPage } from "@/shared/constants";
import Head from "next/head";
import { fetchUser } from "@/services/user-service";
import { GetServerSideProps } from "next";

type DashboardProps = {
  shouldFetchDocument: boolean;
};

const Dashboard: NextPageWithLayout<DashboardProps> = ({
  shouldFetchDocument,
}) => {
  return (
    <div>
      <Head>
        <title>Dashboard | Leo</title>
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
      <DashboardView shouldFetchDocument={shouldFetchDocument} />
    </div>
  );
};

Dashboard.getLayout = function getLayout(page: ReactElement) {
  return (
    <DashboardLayout page={DashboardLayoutPage.Dashboard}>
      {page}
    </DashboardLayout>
  );
};

export const getServerSideProps: GetServerSideProps<DashboardProps> = async ({
  req,
}) => {
  try {
    const token = req.cookies["__session"];

    if (!token) {
      return {
        props: {
          shouldFetchDocument: true,
        },
      };
    }

    const user = await fetchUser(token);

    return {
      props: {
        shouldFetchDocument: user ? user.should_fetch_document : true,
      },
    };
  } catch (error) {
    console.error("Error fetching user:", error);
    return {
      props: {
        shouldFetchDocument: false,
        initialUser: null,
      },
    };
  }
};

export default Dashboard;
