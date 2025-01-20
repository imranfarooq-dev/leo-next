import { ReactElement } from "react";
import { HomeView } from "@/views/home";
import { LandingLayout } from "@/layouts/landing-layout";
import { NextPageWithLayout } from "@/pages/_app";
import Head from "next/head";

const Home: NextPageWithLayout = () => {
  return (
    <div>
      <Head>
        <title>Leo | Decipher your archive</title>
      </Head>
      <HomeView />
    </div>
  );
};

Home.getLayout = function getLayout(page: ReactElement) {
  return <LandingLayout>{page}</LandingLayout>;
};

export default Home;
