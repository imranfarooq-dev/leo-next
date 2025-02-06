import {
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  useMemo,
} from "react";
import classNames from "classnames";
import { Button } from "@/components/ui/Button";
import Image from "next/image";
import MutedExport from "@/assets/icon/muted-export.svg";
import AI from "@/assets/icon/ai.svg";
import { VersionHistory } from "@/components/document/editors/editor-footer/VersionHistory";
import { useDocumentContext } from "@/contexts/useDocumentContext";
import { handleExportImage } from "@/services/gotenberg-service";
import { downloadZipFromResponse } from "@/shared/utils";
import { useAuth } from "@clerk/nextjs";
import { Image as ImageType } from "@/types/dashboard/image";

type Props = {
  isLoading: boolean;
  handleTranscribe: () => void;
};

export const EditorFooter: FunctionComponent<PropsWithChildren<Props>> = ({
  isLoading,
  handleTranscribe,
}) => {
  const {
    state: { selectedImage, showDocumentMetadata },
  } = useDocumentContext();

  const { getToken } = useAuth();

  const isDisabled = useMemo(() => {
    return !(
      (selectedImage as ImageType)?.transcription_id ||
      (selectedImage as ImageType)?.ai_transcription_text
    );
  }, [selectedImage]);

  const handleExportClick = useCallback(async () => {
    if (!selectedImage || !showDocumentMetadata) return;
    const token = await getToken();

    if (!token) return;

    const response = await handleExportImage(token, selectedImage.id);

    if (!response) return;
    const fileName = showDocumentMetadata.document_name;
    const blob = new Blob([response.data], { type: "application/zip" });

    downloadZipFromResponse(blob, fileName);
  }, [getToken, selectedImage, showDocumentMetadata]);

  return (
    <div className={classNames("flex justify-between pt-6")}>
      <Button
        variant={"outline"}
        className={classNames("flex gap-1.5 px-5 py-2 text-sm")}
        disabled={isDisabled}
        onClick={handleExportClick}
      >
        <Image src={MutedExport} alt={"muted-export"} unoptimized={true} />
        Export
      </Button>
      <div className={classNames("flex gap-3")}>
        <Button
          disabled={isLoading}
          onClick={handleTranscribe}
          className={classNames("flex items-center gap-1.5 px-5 py-2 text-sm")}
        >
          <Image src={AI} alt={"ai-icon"} unoptimized={true} />
          Transcribe
        </Button>
        <VersionHistory />
      </div>
    </div>
  );
};
