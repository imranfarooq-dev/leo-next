import { NextPageWithLayout } from "@/pages/_app";
import { ReactElement } from "react";
import { LegalLayout } from "@/layouts/legal-layout";
import { PrivacyPolicyView } from "@/views/legal/privacy";
import Head from "next/head";

const PrivacyPolicy: NextPageWithLayout = () => {
  return (
    <div>
      <Head>
        <title>Privacy Policy | Leo</title>
      </Head>
      <PrivacyPolicyView />;
    </div>
  );
};

PrivacyPolicy.getLayout = function getLayout(page: ReactElement) {
  return <LegalLayout>{page}</LegalLayout>;
};

export default PrivacyPolicy;
