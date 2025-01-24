import { NextPageWithLayout } from "@/pages/_app";
import { TermsAndConditionView } from "@/views/legal/terms";
import { ReactElement } from "react";
import { LegalLayout } from "@/layouts/legal-layout";
import Head from "next/head";

const TermsAndCondition: NextPageWithLayout = () => {
  return (
    <div>
      <Head>
        <title>Terms and Conditions | Leo</title>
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
      <TermsAndConditionView />;
    </div>
  );
};

TermsAndCondition.getLayout = function getLayout(page: ReactElement) {
  return <LegalLayout>{page}</LegalLayout>;
};

export default TermsAndCondition;
