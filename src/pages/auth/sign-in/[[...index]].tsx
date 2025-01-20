import { ReactElement } from "react";
import { NextPageWithLayout } from "@/pages/_app";
import { SignInView } from "@/views/auth/signin";
import { AuthLayout } from "@/layouts/auth-layout";
import Head from "next/head";

const SignIn: NextPageWithLayout = () => {
  return (
    <div>
      <Head>
        <title>Sign In | Leo</title>
      </Head>
      <SignInView />
    </div>
  );
};

SignIn.getLayout = function getLayout(page: ReactElement) {
  return <AuthLayout isLogin={true}>{page}</AuthLayout>;
};

export default SignIn;
