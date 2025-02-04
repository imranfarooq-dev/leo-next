import { ReactElement } from "react";
import { NextPageWithLayout } from "@/pages/_app";
import { DashboardLayout } from "@/layouts/dashboard-layout";
import { DocumentView } from "@/views/document";
import { DashboardLayoutPage } from "@/shared/constants";
import Head from "next/head";
import classNames from "classnames";

const Document: NextPageWithLayout = () => {
  return (
    <div className={classNames("flex h-[calc(100vh-128px)]")}>
      <Head>
        <title>Document | Leo</title>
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
      <DocumentView />
    </div>
  );
};

Document.getLayout = function getLayout(page: ReactElement) {
  return (
    <DashboardLayout page={DashboardLayoutPage.Transcription}>
      {page}
    </DashboardLayout>
  );
};

export default Document;
