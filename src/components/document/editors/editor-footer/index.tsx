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
import { handleExportImage } from "@/services/gotenberg-service";
import { downloadZipFromResponse } from "@/shared/utils";
import { useDocumentStore } from "@/stores/useDocumentStore";
import { Image as ImageType } from "@/types/dashboard";
import { useExportStore } from "@/stores/useExportStore";
import ExportModal from "@/components/common/modal/export-model";
type Props = {
  isLoading: boolean;
  handleTranscribe: () => void;
};

export const EditorFooter: FunctionComponent<PropsWithChildren<Props>> = ({
  isLoading,
  handleTranscribe,
}) => {
  const { selectedImageId, currentDocument } = useDocumentStore();
  const { setExportModalOpen, isExportModalOpen } = useExportStore();

  const isExportDisabled = useMemo(() => {
    const selectedImage: ImageType | undefined = currentDocument?.images.find(
      (image) => image.id === selectedImageId,
    );
    if (!selectedImage) return false;

    return !(
      selectedImage?.transcription_id ||
      selectedImage?.ai_transcription_text ||
      selectedImage?.image_url
    );
  }, [selectedImageId, currentDocument]);

  const isTranscribeDisabled = useMemo(() => {
    const selectedImage: ImageType | undefined = currentDocument?.images.find(
      (image) => image.id === selectedImageId,
    );
    if (!selectedImage) return false;

    return !selectedImage?.image_url;
  }, [selectedImageId, currentDocument]);

  const handleExportClick = useCallback(async () => {
    if (!selectedImageId || !currentDocument) return;
    setExportModalOpen(true);
  }, [selectedImageId, currentDocument]);

  return (
    <div className={classNames("flex justify-between pt-6")}>
      <Button
        variant={"outline"}
        className={classNames("flex gap-1.5 px-5 py-2 text-sm")}
        disabled={isExportDisabled}
        onClick={handleExportClick}
      >
        <Image src={MutedExport} alt={"muted-export"} unoptimized={true} />
        Export
      </Button>
      <div className={classNames("flex gap-3")}>
        <Button
          disabled={isTranscribeDisabled}
          onClick={handleTranscribe}
          className={classNames("flex items-center gap-1.5 px-5 py-2 text-sm")}
        >
          <Image src={AI} alt={"ai-icon"} unoptimized={true} />
          Transcribe
        </Button>
        <VersionHistory />
      </div>
      {isExportModalOpen && <ExportModal />}
    </div>
  );
};
