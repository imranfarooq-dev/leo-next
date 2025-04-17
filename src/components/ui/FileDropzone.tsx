import classNames from "classnames";
import Image from "next/image";
import MutedUploadImage from "@/assets/icon/muted-upload-image.svg";
import {
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  useEffect,
  ChangeEvent,
} from "react";
import { useDragAndDropFiles } from "@/hooks/useDragDropFiles";
import extractPDFImages from "@/utils/extractPDFImages";
import { toast } from "sonner";

type Props = {
  onFileUpload: (files: File[]) => void;
};

export const FileDropzone: FunctionComponent<PropsWithChildren<Props>> = ({
  onFileUpload,
}) => {
  const {
    handleDragEnter,
    handleDragLeave,
    handleDragOver,
    handleDrop,
    isDragging,
    droppedFiles,
  } = useDragAndDropFiles();

  const handleInputFileChange = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const files = event.target.files;

      if (files && files.length > 0) {
        let pdfImages: File[] = [];

        const pdfFiles = Array.from(files).filter((file) =>
          file.type.includes("pdf"),
        );
        if (pdfFiles.length > 0) {
          const result = await extractPDFImages(pdfFiles);
          if (result.error) {
            toast.error("Failed to extract images from pdf!");
          } else {
            pdfImages = result.files;
            if (result.files.length == 0) {
              toast.warning("Images are not found in pdf");
            }
          }
        }
        const imagesFiles = Array.from(files).filter(
          (file) => !file.type.includes("pdf"),
        );

        const combinedFiles = [...imagesFiles, ...pdfImages];

        const fileArray = Array.from(combinedFiles);

        onFileUpload(fileArray);
        event.target.value = "";
      }
    },
    [onFileUpload],
  );

  const handleDroppedFiles = useCallback(
    async (files: File[]) => {
      let pdfImages: File[] = [];

      const pdfFiles = files.filter((file) => file.type.includes("pdf"));
      if (pdfFiles.length > 0) {
        const result = await extractPDFImages(pdfFiles);
        if (result.error) {
          toast.error("Failed to extract images from pdf!");
        } else {
          pdfImages = result.files;
          if (result.files.length === 0) {
            toast.warning("Images are not found in pdf");
          }
        }
      }

      const imageFiles = files.filter((file) => !file.type.includes("pdf"));
      const combinedFiles = [...imageFiles, ...pdfImages];

      onFileUpload(combinedFiles);
    },
    [onFileUpload],
  );

  useEffect(() => {
    if (!droppedFiles) return;

    handleDroppedFiles(droppedFiles);
  }, [droppedFiles, handleDroppedFiles]);
  return (
    <label
      onDragOver={handleDragOver}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={classNames(
        "mt-4 flex h-full cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-light-subtle bg-light-accent p-4 hover:bg-light-foreground",
        { "bg-light-foreground": isDragging },
      )}
    >
      <Image
        src={MutedUploadImage}
        alt={"muted-upload-image-icon"}
        width={40}
        height={40}
        unoptimized={true}
      />
      <p className={classNames("text-sm font-medium text-muted-secondary")}>
        Drag and drop images or{" "}
        <span className={classNames("font-bold text-primary")}>browse</span> for
        files to upload
      </p>
      <p className={classNames("text-xs font-normal leading-4 text-muted")}>
        Supported file types:{" "}
        <span className={classNames("text-primary")}>
          JPEG, JPG, PNG, PDF, HEIC, HEIF.
        </span>
        <br /> Image size up to{" "}
        <span className={classNames("text-primary")}>50MB.</span>
      </p>
      <input
        multiple
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/heic,image/heif,application/pdf"
        style={{ display: "none" }}
        onChange={handleInputFileChange}
      />
    </label>
  );
};
