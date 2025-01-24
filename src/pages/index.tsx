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
      <HomeView />
    </div>
  );
};

Home.getLayout = function getLayout(page: ReactElement) {
  return <LandingLayout>{page}</LandingLayout>;
};

export default Home;
