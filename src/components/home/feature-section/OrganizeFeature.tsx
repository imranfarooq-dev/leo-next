import { FunctionComponent, PropsWithChildren } from "react";
import classNames from "classnames";
import Image from "next/image";
import OrganiseOnePlace from "@/assets/images/landing-page/organize-one-place.png";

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
      <div
        className={classNames("flex flex-col justify-center gap-2 md:gap-6")}
      >
        <p
          className={classNames("font-optima text-3xl md:max-w-md md:text-4xl")}
        >
          State-of-the-art transcription
        </p>
        <p className={classNames("text-muted md:max-w-xl")}>
          Leo uses cutting-edge technology to transform historical documents
          into plain text that’s accessible, searchable, and ready for advanced
          analysis.
        </p>
      </div>
      <Image
        src={OrganiseOnePlace}
        alt={"organize-image"}
        className={classNames("w-full rounded-xl ")}
      />
    </div>
  );
};
