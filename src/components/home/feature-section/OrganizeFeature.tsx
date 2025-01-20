import { FunctionComponent, PropsWithChildren } from "react";
import classNames from "classnames";
import Image from "next/image";
import AITransription from "@/assets/images/landing-page/new/transcription.png";

type Props = {};

export const OrganizeFeature: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  return (
    <div
      className={classNames(
        "grid h-full w-full grid-cols-1 gap-5 rounded-xl bg-light-foreground md:grid-cols-2 md:gap-10",
        "p-5 md:p-20",
      )}
    >
      <Image
        src={AITransription}
        alt={"organize-image"}
        className={classNames("w-full rounded-xl ")}
      />
      <div
        className={classNames("flex flex-col justify-center gap-2 md:gap-6")}
      >
        <p
          className={classNames("font-optima text-3xl md:max-w-md md:text-4xl")}
        >
          AI-powered transcription
        </p>
        <p className={classNames("text-muted md:max-w-xl")}>
          Leo&apos;s AI-powered transcription system is ready to use right out
          of the box, preserving strikethroughs, additions, margin notes, and
          tables with no model training required
        </p>
      </div>
    </div>
  );
};
