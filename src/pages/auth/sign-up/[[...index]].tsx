import { ReactElement } from "react";
import { NextPageWithLayout } from "@/pages/_app";
import { SignUpView } from "@/views/auth/signup";
import { AuthLayout } from "@/layouts/auth-layout";
import Head from "next/head";

const SignUp: NextPageWithLayout = () => {
  return (
    <div>
      <Head>
        <title>Sign In | Leo</title>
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
      <SignUpView />;
    </div>
  );
};

SignUp.getLayout = function getLayout(page: ReactElement) {
  return <AuthLayout isLogin={false}>{page}</AuthLayout>;
};

export default SignUp;
