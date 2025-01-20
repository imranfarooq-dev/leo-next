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
      </Head>
      <SignUpView />;
    </div>
  );
};

SignUp.getLayout = function getLayout(page: ReactElement) {
  return <AuthLayout isLogin={false}>{page}</AuthLayout>;
};

export default SignUp;
