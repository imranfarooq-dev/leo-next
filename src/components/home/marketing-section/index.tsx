import { FunctionComponent, PropsWithChildren, useCallback } from "react";
import classNames from "classnames";
import { Button } from "@/components/ui/Button";
import { useRouter } from "next/router";
import { ROUTES } from "@/shared/routes";

type Props = {};

export const MarketingSection: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  const router = useRouter();

  const handleGetStartedClick = useCallback(() => {
    router.push(ROUTES.dashboard);
  }, [router]);

  return (
    <div
      className={classNames(
        "mb-8 flex flex-col items-center gap-3 rounded-xl bg-primary px-5 py-8 md:mb-20 md:gap-5 md:px-24 md:py-14",
      )}
    >
      <p
        className={classNames(
          "text-center font-optima text-3xl text-white md:text-5xl",
        )}
      >
        Supercharge Your Manuscript Workflow
      </p>
      <p
        className={classNames(
          "text-center text-lg leading-7 text-light md:max-w-3xl md:text-xl",
        )}
      >
        Experience the ease and efficiency of Leo. Simplify your work, speed up
        your processes, and elevate the quality of your manuscripts
        effortlessly.
      </p>
      <Button
        onClick={handleGetStartedClick}
        className={classNames("mt-3 px-6 md:mt-6")}
      >
        Get Started now
      </Button>
    </div>
  );
};
