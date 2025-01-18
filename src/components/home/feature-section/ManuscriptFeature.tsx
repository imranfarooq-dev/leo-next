import { FunctionComponent, PropsWithChildren } from "react";
import classNames from "classnames";
import TranscribeManually from "@/assets/images/landing-page/transcribe-manually.png";
import Image from "next/image";

type Props = {};

export const ManuscriptFeature: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  return (
    <div
      className={classNames(
        "grid h-full w-full grid-cols-1 gap-5 rounded-xl md:grid-cols-2 md:gap-10",
        "p-5 md:p-20",
      )}
    >
      <Image
        src={TranscribeManually}
        alt={"transcribe-manually"}
        className={classNames("order-2 w-full rounded-xl md:order-1")}
      />
      <div
        className={classNames(
          "order-1 flex flex-col justify-center gap-2 md:order-1 md:gap-6",
        )}
      >
        <p
          className={classNames("font-optima text-3xl md:max-w-md md:text-4xl")}
        >
          Seamless organization
        </p>
        <p className={classNames("text-muted md:max-w-xl")}>
          Keep all your primary sources in one place, categorized, and easy to
          find with Leo’s intuitive file structure, advanced search and metadata
          filtering capabilities.
        </p>
      </div>
    </div>
  );
};
