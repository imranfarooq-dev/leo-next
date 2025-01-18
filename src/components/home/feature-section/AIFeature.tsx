import { FunctionComponent, PropsWithChildren, useCallback } from "react";
import classNames from "classnames";
import { Button } from "@/components/ui/Button";
import AITransription from "@/assets/images/landing-page/ai-powered-transcription.png";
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
      <div
        className={classNames("flex flex-col justify-center gap-2 md:gap-6")}
      >
        <p
          className={classNames(
            "font-optima text-3xl text-white md:max-w-md md:text-4xl",
          )}
        >
          AI-powered transcription
        </p>
        <p className={classNames("text-light md:max-w-xl")}>
          Leo&apos;s AI-powered transcription system is ready to use right out
          of the box, preserving strikethroughs, additions, margin notes, and
          tables with no model training required.
        </p>
        <Button
          onClick={handleGetStartedClick}
          className={classNames("mt-5 px-6 md:mt-4 md:w-fit")}
        >
          Get Started
        </Button>
      </div>
      <Image
        src={AITransription}
        alt={"ai-transcription"}
        className={classNames("w-full rounded-xl")}
      />
    </div>
  );
};
