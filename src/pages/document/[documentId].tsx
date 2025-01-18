import { ReactElement } from "react";
import { NextPageWithLayout } from "@/pages/_app";
import { DashboardLayout } from "@/layouts/dashboard-layout";
import { DocumentView } from "@/views/document";
import { DashboardLayoutPage } from "@/shared/constants";
import Head from "next/head";
import classNames from "classnames";

const Document: NextPageWithLayout = () => {
  return (
    <div className={classNames("flex flex-1")}>
      <Head>
        <title>Document | LEO</title>
      </Head>
      <DocumentView />;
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
