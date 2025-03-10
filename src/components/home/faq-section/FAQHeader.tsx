import { Button } from "@/components/ui/Button";
import classNames from "classnames";
import { FunctionComponent, PropsWithChildren, useCallback } from "react";

type Props = {};

export const FAQHeader: FunctionComponent<PropsWithChildren<Props>> = () => {
  const handleContactUsClick = useCallback(() => {
    window.location.href = "mailto:support@tryleo.ai";
  }, []);

  return (
    <div className={classNames("flex flex-col gap-3 md:gap-5")}>
      <p className={classNames("font-optima text-3xl font-bold md:text-5xl")}>
        FAQs
      </p>
      <p
        className={classNames(
          "text-lg leading-7 text-muted md:max-w-3xl md:text-xl",
        )}
      >
        If you have a question that isn&apos;t answered here, join our{" "}
        <a
          href="https://community.tryleo.ai/"
          target="_blank"
          rel="noreferrer"
          className="text-primary hover:underline"
        >
          community
        </a>{" "}
        or get in touch directly by pressing the button below and we&apos;ll be
        happy to help
      </p>

      <Button
        onClick={handleContactUsClick}
        className={classNames("mt-5 px-10 md:mt-4 md:w-fit")}
      >
        Contact us
      </Button>
    </div>
  );
};
