import { FunctionComponent, PropsWithChildren, useMemo } from "react";
import classNames from "classnames";
import { CellContext } from "@tanstack/table-core";
import { DocumentSummary } from "@/types/dashboard";
import { useDocumentContext } from "@/contexts/useDocumentContext";

type Props = {
  info: CellContext<
    DocumentSummary,
    {
      number_of_images_draft: number;
      number_of_images_transcribed: number;
      number_of_images_finalised: number;
    }
  >;
};

export const TranscriptionBar: FunctionComponent<PropsWithChildren<Props>> = ({
  info,
}) => {
  const {
    state: { showDocumentMetadata },
  } = useDocumentContext();
  const {
    number_of_images_draft,
    number_of_images_transcribed,
    number_of_images_finalised,
  } = info.getValue();

  const { finalisedPercentage, transcribedPercentage } = useMemo(
    () => ({
      finalisedPercentage:
        number_of_images_draft +
        number_of_images_transcribed +
        number_of_images_finalised
          ? (number_of_images_finalised /
              (number_of_images_draft +
                number_of_images_transcribed +
                number_of_images_finalised)) *
            100
          : 0,
      transcribedPercentage:
        number_of_images_draft +
        number_of_images_transcribed +
        number_of_images_finalised
          ? (number_of_images_transcribed /
              (number_of_images_draft +
                number_of_images_transcribed +
                number_of_images_finalised)) *
            100
          : 0,
    }),
    [
      number_of_images_draft,
      number_of_images_transcribed,
      number_of_images_finalised,
    ],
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
