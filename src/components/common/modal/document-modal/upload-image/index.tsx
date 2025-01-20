import classNames from "classnames";
import { useDocumentContext } from "@/contexts/useDocumentContext";
import { FileDropzone } from "@/components/ui/FileDropzone";
import { useCallback } from "react";
import { DocumentAction } from "@/contexts/actions";
import { UploadedImagesList } from "@/components/common/modal/UploadedImagesLists";
import { MAX_IMAGE_UPLOAD_LIMIT } from "@/shared/constants";
import { toast } from "sonner";

export const UploadImageBody = () => {
  const {
    state: { addDocument },
    dispatch,
  } = useDocumentContext();

  const handleAddFile = useCallback(
    (files: File[]) => {
      if (addDocument?.images.length + files.length >= MAX_IMAGE_UPLOAD_LIMIT) {
        toast.error(
          `Only ${MAX_IMAGE_UPLOAD_LIMIT} images can be uploaded at a time`,
        );
        return;
      }
      dispatch({
        type: DocumentAction.SetAddDocument,
        payload: {
          ...addDocument,
          images: [...(addDocument?.images || []), ...files],
        },
      });
    },
    [addDocument, dispatch],
  );

  const handleDelete = useCallback(
    (index: number, file: File) => {
      if (!addDocument) return;

      let updatedFiles = [...addDocument.images];
      updatedFiles.splice(index, 1);

      const tempSelectedImages = addDocument.selectedImages;
      tempSelectedImages.delete(file.name);

      dispatch({
        type: DocumentAction.SetAddDocument,
        payload: {
          ...addDocument,
          images: updatedFiles,
          selectedImages: tempSelectedImages,
        },
      });
    },
    [addDocument, dispatch],
  );

  const handleSelectImage = useCallback(
    (file: File) => {
      const tempSelectedImages = addDocument.selectedImages;

      tempSelectedImages.has(file.name)
        ? tempSelectedImages.delete(file.name)
        : tempSelectedImages.set(file.name, file);

      dispatch({
        type: DocumentAction.SetAddDocument,
        payload: { ...addDocument, selectedImages: tempSelectedImages },
      });
    },
    [addDocument, dispatch],
  );

  const toggleSelectAllImages = useCallback(() => {
    const { images, selectedImages } = addDocument;
    const updatedSelectedImages = new Map<string, File>();

    if (images.length === selectedImages.size) {
      dispatch({
        type: DocumentAction.SetAddDocument,
        payload: { ...addDocument, selectedImages: updatedSelectedImages },
      });
    } else {
      images.forEach((image) => {
        updatedSelectedImages.set(image.name, image);
      });

      dispatch({
        type: DocumentAction.SetAddDocument,
        payload: { ...addDocument, selectedImages: updatedSelectedImages },
      });
    }
  }, [addDocument, dispatch]);

  return (
    <div className={classNames("flex flex-col gap-5")}>
      <p className={classNames("text-left text-2xl font-bold")}>
        Upload images & transcribe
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
