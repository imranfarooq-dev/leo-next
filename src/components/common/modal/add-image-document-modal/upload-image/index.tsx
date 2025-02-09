import { FunctionComponent, PropsWithChildren, useCallback } from "react";
import { UploadedImagesList } from "@/components/common/modal/UploadedImagesLists";
import { FileDropzone } from "@/components/ui/FileDropzone";
import { toast } from "sonner";
import { MAX_IMAGE_UPLOAD_LIMIT } from "@/shared/constants";
import { useDocumentStore } from "@/stores/useDocumentStore";

type Props = {};

export const UploadImageBody: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  const { addImageDocument, setAddImageDocument } = useDocumentStore();

  const handleAddFile = useCallback(
    (files: File[]) => {
      if (
        addImageDocument?.images.length + files.length >=
        MAX_IMAGE_UPLOAD_LIMIT
      ) {
        toast.error(
          `Only ${MAX_IMAGE_UPLOAD_LIMIT} images can be upload at a time`,
        );
        return;
      }
      setAddImageDocument({
        ...addImageDocument,
        images: [...(addImageDocument?.images || []), ...files],
      });
    },
    [addImageDocument, setAddImageDocument],
  );

  const handleDelete = useCallback(
    (index: number, image: File) => {
      if (!addImageDocument) return;

      let updatedFiles = [...addImageDocument.images];
      updatedFiles.splice(index, 1);

      const tempSelectedImages = addImageDocument.selectedImages;
      tempSelectedImages.delete(image.name);

      setAddImageDocument({
        ...addImageDocument,
        images: updatedFiles,
        selectedImages: tempSelectedImages,
      });
    },
    [addImageDocument, setAddImageDocument],
  );

  const handleSelectImage = useCallback(
    (file: File) => {
      const tempSelectedImages = addImageDocument.selectedImages;

      tempSelectedImages.has(file.name)
        ? tempSelectedImages.delete(file.name)
        : tempSelectedImages.set(file.name, file);

      setAddImageDocument({
        ...addImageDocument,
        selectedImages: tempSelectedImages,
      });
    },
    [addImageDocument, setAddImageDocument],
  );

  const toggleSelectAllImages = useCallback(() => {
    const { images, selectedImages } = addImageDocument;
    const updatedSelectedImages = new Map<string, File>();

    if (images.length === selectedImages.size) {
      setAddImageDocument({
        ...addImageDocument,
        selectedImages: updatedSelectedImages,
      });
    } else {
      images.forEach((image) => {
        updatedSelectedImages.set(image.name, image);
      });

      setAddImageDocument({
        ...addImageDocument,
        selectedImages: updatedSelectedImages,
      });
    }
  }, [addImageDocument, setAddImageDocument]);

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
