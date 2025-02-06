import Image from "next/image";
import TranscriptionLoaderImage from "@/assets/images/document/transcription-loader.svg";
import classNames from "classnames";
import {
  FunctionComponent,
  PropsWithChildren,
  useEffect,
  useState,
} from "react";

const MAX_DOT = 5;

type Props = {};

export const DocumentsLoader: FunctionComponent<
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
        "flex h-full flex-col items-center justify-center gap-6",
      )}
    >
      <Image
        src={TranscriptionLoaderImage}
        alt="Loading..."
        width={100}
        height={100}
        unoptimized={true}
      />
      <p
        className={classNames("max-w-48 text-center font-normal text-primary")}
      >
        Fetching items...
      </p>
      <div className={classNames("flex w-11 gap-1")}>
        {Array.from({ length: MAX_DOT }).map((_, index) => (
          <div
            key={index}
            className={classNames(
              "h-2 w-2 rounded-full transition-colors duration-200",
              index === dotIndex ? "bg-gray-400" : "bg-gray-200",
            )}
          />
        ))}
      </div>
    </div>
  );
};
