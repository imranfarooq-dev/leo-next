import {
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  useEffect,
  useRef,
  ChangeEvent,
} from "react";
import classNames from "classnames";
import { Checkbox } from "@/components/ui/Checkbox";
import { useDragAndDropFiles } from "@/hooks/useDragDropFiles";
import { ImageList } from "@/components/common/modal/ImageList";
import { AddDocument, AddDocumentImage } from "@/types/dashboard";

type Props = {
  data: AddDocumentImage | AddDocument;
  handleAddFile: (files: File[]) => void;
  handleDelete: (index: number, file: File) => void;
  handleSelectImage: (file: File) => void;
  toggleSelectAllImages: () => void;
};

export const UploadedImagesList: FunctionComponent<
  PropsWithChildren<Props>
> = ({
  data,
  handleAddFile,
  handleDelete,
  handleSelectImage,
  toggleSelectAllImages,
}) => {
  const {
    handleDragEnter,
    handleDragLeave,
    handleDragOver,
    handleDrop,
    isDragging,
    droppedFiles,
    clearDroppedFiles,
  } = useDragAndDropFiles();

  // Create a stable reference to handleAddFile
  const addFileRef = useRef(handleAddFile);

  // Update the ref when handleAddFile changes
  useEffect(() => {
    addFileRef.current = handleAddFile;
  }, [handleAddFile]);

  const handleInputFileChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const files = event.target.files;
      if (files && files.length > 0 && addFileRef.current) {
        const fileArray = Array.from(files);
        addFileRef.current(fileArray);
      }
    },
    [], // No dependencies needed since we use the ref
  );

  useEffect(() => {
    if (!droppedFiles || !addFileRef.current) return;

    addFileRef.current(droppedFiles);
    clearDroppedFiles(); // Clear the files after handling them
  }, [droppedFiles, clearDroppedFiles]);

  return (
    <div className={classNames("h-full gap-5 pt-5")}>
      <div className={classNames("flex h-full flex-1 flex-col gap-2")}>
        {/*Selected Counter*/}
        <div className={classNames("flex items-center gap-3 px-2")}>
          <Checkbox
            checked={data.selectedImages.size === data.images.length}
            onChange={toggleSelectAllImages}
          />
          <p
            className={classNames(
              "flex-1 text-left text-sm font-semibold text-muted-secondary",
            )}
          >
            Apply automated transcription
          </p>
          <p className={classNames("text-sm font-normal text-muted")}>
            {`${data.selectedImages.size} selected`}
          </p>
        </div>
        <div
          onDragOver={handleDragOver}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={classNames("overflow-y-auto p-2", {
            "rounded-lg border border-light-tertiary bg-light-foreground":
              isDragging,
          })}
        >
          {data?.images.map((image, index) => (
            <ImageList
              key={`${image.name}-${index}`}
              imageName={image.name}
              isChecked={data?.selectedImages.has(image.name)}
              handleDelete={() => handleDelete(index, image)}
              handleSelectImage={() => handleSelectImage(image)}
            />
          ))}
        </div>

        <div className={classNames("flex flex-col gap-2")}>
          <p
            className={classNames(
              "items-center text-left text-sm font-normal text-muted-secondary",
            )}
          >
            To add more images, drag and drop or{" "}
            <label
              className={classNames(
                "mx-1 cursor-pointer font-bold text-primary",
              )}
            >
              <span>browse</span>
              <input
                multiple
                type="file"
                // accept="image/jpeg,image/jpg,image/png,application/pdf"
                accept="image/jpeg,image/jpg,image/png"
                style={{ display: "none" }}
                onChange={handleInputFileChange}
              />
            </label>{" "}
            for files to upload
          </p>
        </div>
      </div>
    </div>
  );
};
