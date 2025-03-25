import { ReactElement, ReactNode } from "react";
import { NextPage } from "next";
import type { AppProps } from "next/app";
import { NextFontWithVariable } from "next/dist/compiled/@next/font";
import { ClerkProvider } from "@clerk/nextjs";
import classNames from "classnames";
import "@/styles/globals.css";
import { Lato } from "next/font/google";
import localFont from "next/font/local";
import { Toaster } from "sonner";
import { StoreProvider } from "@/components/providers/StoreProvider";
import { AxiosProvider } from "@/components/providers/AxiosProvider";
import ErrorBoundary from "@/components/ErrorBoundary";
import Head from "next/head";

const lato: NextFontWithVariable = Lato({
  subsets: ["latin"],
  weight: ["100", "300", "400", "700", "900"],
  variable: "--font-lato",
});

const optima: NextFontWithVariable = localFont({
  src: "../fonts/optima.ttf",
  variable: "--font-optima",
});

export type NextPageWithLayout<P = {}, IP = P> = NextPage<P, IP> & {
  getLayout?: (page: ReactElement) => ReactNode;
};

type AppPropsWithLayout = AppProps & {
  Component: NextPageWithLayout;
};

export default function MyApp({ Component, pageProps }: AppPropsWithLayout) {
  const getLayout = Component.getLayout ?? ((page) => page);

  return (
    <>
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
              operatingSystem: "Web",
              offers: {
                "@type": "Offer",
                price: "0",
                priceCurrency: "USD",
              },
              featureList: [
                "AI-powered transcription",
                "Historical document management",
                "Strikethrough preservation",
                "Margin notes support",
                "Table recognition",
              ],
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
      <ErrorBoundary>
        <ClerkProvider>
          <StoreProvider>
            <AxiosProvider>
              <main
                className={classNames(
                  lato.className,
                  lato.variable,
                  optima.variable,
                )}
              >
                <Toaster position={"bottom-center"} />
                {getLayout(<Component {...pageProps} />)}
              </main>
            </AxiosProvider>
          </StoreProvider>
        </ClerkProvider>
      </ErrorBoundary>
    </>
  );
}
