import { FunctionComponent, PropsWithChildren, useMemo } from "react";
import classNames from "classnames";
import { CellContext } from "@tanstack/table-core";
import { Document, Image } from "@/types/dashboard";
import { useDocumentStore } from "@/stores/useDocumentStore";
import { TranscriptionStatus } from "@/shared/constants";

type Props = {
  info: CellContext<Document, Image[]>;
};

export const TranscriptionBar: FunctionComponent<PropsWithChildren<Props>> = ({
  info,
}) => {
  const { showDocumentMetadata } = useDocumentStore();
  const images = info.getValue();

  const { transcribedImages, finalisedImages } = useMemo(
    () => ({
      transcribedImages: images.filter(
        (image) =>
          image.transcription_status === TranscriptionStatus.Transcribed,
      ),
      finalisedImages: images.filter(
        (image) => image.transcription_status === TranscriptionStatus.Finalised,
      ),
    }),
    [images],
  );

  const { finalisedPercentage, transcribedPercentage } = useMemo(
    () => ({
      finalisedPercentage: images.length
        ? (finalisedImages.length / images.length) * 100
        : 0,
      transcribedPercentage: images.length
        ? (transcribedImages.length / images.length) * 100
        : 0,
    }),
    [images.length, finalisedImages.length, transcribedImages.length],
  );

  const isSelected = useMemo(() => {
    return (
      info.row.getIsSelected() ||
      showDocumentMetadata?.id === info.row.original.id
    );
  }, [info.row, showDocumentMetadata?.id]);

  return (
    <div
      className={classNames("h-2.5 w-full rounded-full bg-light-foreground")}
    >
      <div className="relative h-full w-full">
        <div
          className={classNames("absolute h-2.5 rounded-full bg-light-subtle", {
            "!bg-secondary": isSelected,
          })}
          style={{ width: `${finalisedPercentage}%` }}
        />
        <div
          className={classNames(
            "absolute h-2.5 rounded-full bg-light-subtle/50",
            {
              "!bg-secondary/50": isSelected,
            },
          )}
          style={{ width: `${finalisedPercentage + transcribedPercentage}%` }}
        />
      </div>
    </div>
  );
};
