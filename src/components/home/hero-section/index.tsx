import { FunctionComponent, PropsWithChildren, useCallback } from "react";
import classNames from "classnames";
import Image from "next/image";
import { NavBar } from "@/components/layout/navbar";
import { Button } from "@/components/ui/Button";
import HeroImage from "@/assets/images/landing-page/hero-image.png";
import ChevronRight from "@/assets/icon/chevron-right.svg";
import { useRouter } from "next/router";
import { ROUTES } from "@/shared/routes";

type Props = {};

export const HeroSection: FunctionComponent<PropsWithChildren<Props>> = () => {
  const router = useRouter();

  const handleGetStartedClick = useCallback(() => {
    router.push(ROUTES.dashboard);
  }, [router]);

  return (
    <div className={classNames("w-full rounded-xl bg-primary")}>
      <div className={classNames("px-5 pt-6 lg:px-10")}>
        <NavBar />
      </div>
      <div
        className={classNames("flex flex-col items-center px-5 pt-4 md:pt-14")}
      >
        <div
          className={classNames(
            "flex w-full flex-col items-center gap-5 text-center md:max-w-2xl",
          )}
        >
          <p
            className={classNames(
              "font-optima text-6xl font-bold leading-18 text-white",
            )}
          >
            Decipher your archive
          </p>
          <p className={classNames("text-xl leading-7 text-light")}>
            Transcribe, organize, and store your documents with the power of AI
          </p>
          <Button
            onClick={handleGetStartedClick}
            className={classNames(
              "mt-10 flex w-full justify-center px-6 md:w-fit",
            )}
          >
            <div className={classNames("flex gap-2")}>
              <p>Get started for Free</p>
              <Image
                src={ChevronRight}
                alt={"chevron-right"}
                width={24}
                height={24}
              />
            </div>
          </Button>
        </div>
        <Image
          src={HeroImage}
          alt={"hero-image"}
          className={classNames(
            "mt-10 w-full rounded-xl md:mt-14 md:max-w-5xl",
          )}
        />
      </div>
    </div>
  );
};
