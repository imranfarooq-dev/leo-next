import classNames from "classnames";
import { FileDropzone } from "@/components/ui/FileDropzone";
import { useCallback } from "react";
import { UploadedImagesList } from "@/components/common/modal/UploadedImagesLists";
import { MAX_IMAGE_UPLOAD_LIMIT } from "@/shared/constants";
import { toast } from "sonner";
import { useDocumentStore } from "@/stores/useDocumentStore";
import { AddDocument } from "@/types/dashboard";

export const UploadImageBody = () => {
  const { addDocument, setAddDocument } = useDocumentStore();

  const handleAddFile = useCallback(
    (files: File[]) => {
      if (!addDocument) return;

      const newTotalImages = addDocument.images.length + files.length;
      if (newTotalImages >= MAX_IMAGE_UPLOAD_LIMIT) {
        toast.error(
          `Only ${MAX_IMAGE_UPLOAD_LIMIT} images can be uploaded at a time`,
        );
        return;
      }

      // Create new array once
      const newImages = [...addDocument.images, ...files];

      // Update state in a single operation
      setAddDocument({
        ...addDocument,
        images: newImages,
      });
    },
    [addDocument, setAddDocument],
  );

  const handleDelete = useCallback(
    (index: number, file: File) => {
      if (!addDocument) return;

      const updatedFiles = [...addDocument.images];
      updatedFiles.splice(index, 1);

      const tempSelectedImages = new Map(addDocument.selectedImages);
      tempSelectedImages.delete(file.name);

      setAddDocument({
        ...addDocument,
        images: updatedFiles,
        selectedImages: tempSelectedImages,
      });
    },
    [addDocument, setAddDocument],
  );

  const handleSelectImage = useCallback(
    (file: File) => {
      if (!addDocument) return;

      const tempSelectedImages = new Map(addDocument.selectedImages);

      if (tempSelectedImages.has(file.name)) {
        tempSelectedImages.delete(file.name);
      } else {
        tempSelectedImages.set(file.name, file);
      }

      setAddDocument({
        ...addDocument,
        selectedImages: tempSelectedImages,
      });
    },
    [addDocument, setAddDocument],
  );

  const toggleSelectAllImages = useCallback(() => {
    if (!addDocument) return;

    const { images } = addDocument;
    const updatedSelectedImages = new Map<string, File>();

    if (images.length === addDocument.selectedImages.size) {
      setAddDocument({
        ...addDocument,
        selectedImages: updatedSelectedImages,
      });
    } else {
      images.forEach((image: File) => {
        updatedSelectedImages.set(image.name, image);
      });

      setAddDocument({
        ...addDocument,
        selectedImages: updatedSelectedImages,
      });
    }
  }, [addDocument, setAddDocument]);

  return (
    <div className={classNames("h-full gap-5 pb-6")}>
      <p className={classNames("text-left text-2xl font-bold")}>
        Upload images or PDFs & transcribe
      </p>
      {addDocument?.images.length ? (
        <UploadedImagesList
          data={addDocument}
          handleAddFile={handleAddFile}
          handleDelete={handleDelete}
          handleSelectImage={handleSelectImage}
          toggleSelectAllImages={toggleSelectAllImages}
        />
      ) : (
        <FileDropzone onFileUpload={handleAddFile} />
      )}
    </div>
  );
};
