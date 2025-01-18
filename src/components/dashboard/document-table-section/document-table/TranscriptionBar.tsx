import { FunctionComponent, PropsWithChildren, useMemo } from "react";
import classNames from "classnames";
import { CellContext } from "@tanstack/table-core";
import { Image, Document } from "@/types/dashboard";
import { useDocumentContext } from "@/contexts/useDocumentContext";
import { TranscriptionStatus } from "@/shared/constants";

type Props = {
  info: CellContext<Document, Image[]>;
};

export const TranscriptionBar: FunctionComponent<PropsWithChildren<Props>> = ({
  info,
}) => {
  const {
    state: { showDocumentMetadata },
  } = useDocumentContext();
  const images = info.getValue();
  const imagesTranscribed = useMemo(
    () =>
      images.filter(
        (image) =>
          (!!image.transcriptions?.current_transcription_text ||
            !!image.transcriptions?.ai_transcription_text) &&
          image.transcriptions.transcription_status ===
            TranscriptionStatus.Finalised,
      ),
    [images],
  );

  const totalImagesTranscribed = useMemo(
    () =>
      images.length ? (imagesTranscribed.length / images.length) * 100 : 0,
    [images, imagesTranscribed],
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
      <div
        className={classNames("h-2.5 rounded-full bg-light-subtle", {
          "!bg-secondary": isSelected,
        })}
        style={{ width: `${totalImagesTranscribed}%` }}
      />
    </div>
  );
};
