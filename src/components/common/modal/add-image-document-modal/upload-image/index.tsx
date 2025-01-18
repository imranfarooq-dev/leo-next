import { FunctionComponent, PropsWithChildren, useCallback } from "react";
import { useDocumentContext } from "@/contexts/useDocumentContext";
import { UploadedImagesList } from "@/components/common/modal/UploadedImagesLists";
import { FileDropzone } from "@/components/ui/FileDropzone";
import { DocumentAction } from "@/contexts/actions";
import { toast } from "sonner";
import { MAX_IMAGE_UPLOAD_LIMIT } from "@/shared/constants";

type Props = {};

export const UploadImageBody: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  const {
    state: { addImageDocument },
    dispatch,
  } = useDocumentContext();

  const handleAddFile = useCallback(
    (files: File[]) => {
      if (
        addImageDocument?.images.length + files.length >=
        MAX_IMAGE_UPLOAD_LIMIT
      ) {
        toast.error(
          `Only ${MAX_IMAGE_UPLOAD_LIMIT} Images can be upload at a time.`,
        );
        return;
      }
      dispatch({
        type: DocumentAction.SetAddImageDocument,
        payload: {
          ...addImageDocument,
          images: [...(addImageDocument?.images || []), ...files],
        },
      });
    },
    [addImageDocument, dispatch],
  );

  const handleDelete = useCallback(
    (index: number, image: File) => {
      if (!addImageDocument) return;

      let updatedFiles = [...addImageDocument.images];
      updatedFiles.splice(index, 1);

      const tempSelectedImages = addImageDocument.selectedImages;
      tempSelectedImages.delete(image.name);

      dispatch({
        type: DocumentAction.SetAddImageDocument,
        payload: {
          ...addImageDocument,
          images: updatedFiles,
          selectedImages: tempSelectedImages,
        },
      });
    },
    [addImageDocument, dispatch],
  );

  const handleSelectImage = useCallback(
    (file: File) => {
      const tempSelectedImages = addImageDocument.selectedImages;

      tempSelectedImages.has(file.name)
        ? tempSelectedImages.delete(file.name)
        : tempSelectedImages.set(file.name, file);

      dispatch({
        type: DocumentAction.SetAddImageDocument,
        payload: { ...addImageDocument, selectedImages: tempSelectedImages },
      });
    },
    [addImageDocument, dispatch],
  );

  const toggleSelectAllImages = useCallback(() => {
    const { images, selectedImages } = addImageDocument;
    const updatedSelectedImages = new Map<string, File>();

    if (images.length === selectedImages.size) {
      dispatch({
        type: DocumentAction.SetAddImageDocument,
        payload: { ...addImageDocument, selectedImages: updatedSelectedImages }, // Clear all selections
      });
    } else {
      images.forEach((image) => {
        updatedSelectedImages.set(image.name, image);
      });

      dispatch({
        type: DocumentAction.SetAddImageDocument,
        payload: { ...addImageDocument, selectedImages: updatedSelectedImages },
      });
    }
  }, [addImageDocument, dispatch]);

  return addImageDocument.images.length ? (
    <UploadedImagesList
      data={addImageDocument}
      handleAddFile={handleAddFile}
      handleDelete={handleDelete}
      handleSelectImage={handleSelectImage}
      toggleSelectAllImages={toggleSelectAllImages}
    />
  ) : (
    <FileDropzone onFileUpload={handleAddFile} />
  );
};
