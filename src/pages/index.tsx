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
        <meta
          name="description"
          content="Store, organize, and transcribe your historical documents with the power of AI. Leo's AI-powered transcription system preserves strikethroughs, additions, margin notes and tables."
        />

        {/* Open Graph / Social Media Meta Tags */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Leo | Decipher your archive" />
        <meta
          property="og:description"
          content="Store, organize, and transcribe your historical documents with the power of AI. Leo's AI-powered transcription system preserves strikethroughs, additions, margin notes and tables."
        />
        <meta property="og:url" content="https://tryleo.ai" />
        <meta property="og:site_name" content="Leo" />

        {/* Twitter Card Meta Tags */}
        <meta name="twitter:title" content="Leo | Decipher your archive" />
        <meta
          name="twitter:description"
          content="Store, organize, and transcribe your historical documents with the power of AI"
        />

        {/* Schema.org markup for Google */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "SoftwareApplication",
              name: "Leo",
              description:
                "AI-powered historical document transcription and management system",
              applicationCategory: "DocumentManagement",
              provider: {
                "@type": "Organization",
                name: "Leo",
                url: "https://tryleo.ai",
              },
            }),
          }}
        />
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
