import { FunctionComponent, PropsWithChildren, useCallback } from "react";
import classNames from "classnames";
import { Button } from "@/components/ui/Button";
// import AITransription from "@/assets/images/landing-page/ai-powered-transcription.png";
import AITransription from "@/assets/images/landing-page/new/study.png";
import Image from "next/image";
import { ROUTES } from "@/shared/routes";
import { useRouter } from "next/router";

type Props = {};

export const AIFeature: FunctionComponent<PropsWithChildren<Props>> = () => {
  const router = useRouter();

  const handleGetStartedClick = useCallback(() => {
    router.push(ROUTES.dashboard);
  }, [router]);

  return (
    <div
      className={classNames(
        "grid h-full w-full grid-cols-1 gap-10 rounded-xl bg-primary md:grid-cols-2 md:gap-10",
        "p-5 md:p-20",
      )}
    >
      <Image
        src={AITransription}
        alt={"ai-transcription"}
        className={classNames("mx-auto w-1/2 rounded-xl")}
      />
      <div
        className={classNames("flex flex-col justify-center gap-2 md:gap-6")}
      >
        <p
          className={classNames(
            "font-optima text-3xl text-white md:max-w-md md:text-4xl",
          )}
        >
          48% fewer errors
        </p>
        <p className={classNames("text-light md:max-w-xl")}>
          Leo transcribed with 48% fewer errors than the next-best transcription
          model (the Text Titan I from Transkribus), in a randomized sample of
          100 images of early modern English manuscripts from the Folger
          Shakespeare Library
        </p>
        {/* <Button
          onClick={handleGetStartedClick}
          className={classNames("mt-5 px-6 md:mt-4 md:w-fit")}
        >
          Get started
        </Button> */}
      </div>
    </div>
  );
};
