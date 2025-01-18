import {
  FunctionComponent,
  PropsWithChildren,
  useEffect,
  useState,
} from "react";
import classNames from "classnames";
import Image from "next/image";
import TranscriptionLoaderImage from "@/assets/images/document/transcription-loader.svg";

type Props = {};

const MAX_DOT = 5;

export const TranscriptionLoader: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  const [dotIndex, setDotIndex] = useState<number>(0);

  useEffect(() => {
    const timeout = setTimeout(() => {
      const updatedValue = dotIndex + 1;
      setDotIndex(updatedValue >= MAX_DOT ? 0 : updatedValue);
    }, 500);

    return () => {
      clearTimeout(timeout);
    };
  }, [dotIndex]);

  return (
    <div
      className={classNames(
        "flex h-full flex-1 flex-col items-center justify-center gap-6",
      )}
    >
      <Image
        src={TranscriptionLoaderImage}
        alt={"transcription-loader-image"}
        height={100}
        width={100}
      />
      <p
        className={classNames("max-w-48 text-center font-normal text-primary")}
      >
        Please wait a few seconds while AI transcribe your manuscripts
      </p>
      <div className={classNames("flex w-11 gap-1")}>
        {Array.from({ length: MAX_DOT }).map((_, index) => (
          <div
            key={index}
            className={classNames("rounded-full bg-light-tertiary p-1", {
              "bg-light": index === dotIndex,
            })}
          />
        ))}
      </div>
    </div>
  );
};
