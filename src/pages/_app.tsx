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
import ErrorBoundary from "@/components/ErrorBoundary";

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
    <ErrorBoundary>
      <ClerkProvider>
        <StoreProvider>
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
        </StoreProvider>
      </ClerkProvider>
    </ErrorBoundary>
  );
}
