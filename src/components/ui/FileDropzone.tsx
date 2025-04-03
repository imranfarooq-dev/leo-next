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
    (event: ChangeEvent<HTMLInputElement>) => {
      const files = event.target.files;
      if (files && files.length > 0) {
        const fileArray = Array.from(files);
        onFileUpload(fileArray);
      }
    },
    [onFileUpload],
  );

  const handleDroppedFiles = useCallback(
    (files: File[]) => {
      onFileUpload(files);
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
          {/* JPEG, JPG, PNG, HEIC, HEIF, PDF. */}
          JPEG, JPG, PNG, HEIC, HEIF.
        </span>
        <br /> Image size up to{" "}
        <span className={classNames("text-primary")}>50MB.</span>
      </p>
      <input
        multiple
        type="file"
        // accept="image/jpeg,image/jpg,image/png,image/heic,image/heif,application/pdf"
        accept="image/jpeg,image/jpg,image/png,image/heic,image/heif"
        style={{ display: "none" }}
        onChange={handleInputFileChange}
      />
    </label>
  );
};
