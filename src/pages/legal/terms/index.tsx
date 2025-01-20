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
      </Head>
      <TermsAndConditionView />;
    </div>
  );
};

TermsAndCondition.getLayout = function getLayout(page: ReactElement) {
  return <LegalLayout>{page}</LegalLayout>;
};

export default TermsAndCondition;
