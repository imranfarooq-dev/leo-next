import classNames from "classnames";
import { Button } from "@/components/ui/Button";
import {
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  useMemo,
  useState,
} from "react";
import { AddImageDocumentStage, TRANSCRIBE_COST } from "@/shared/constants";
import { Image } from "@/types/dashboard";
import { transcribe } from "@/services/ai-service";
import { useSubscriptionStore } from "@/stores/useSubscriptionStore";
import { useDocumentStore } from "@/stores/useDocumentStore";
import { useUploadQueueStore } from "@/stores/useUploadQueueStore";
import { createImages } from "@/services/image-service";

type Props = {};

export const AddImageModalFooter: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  const [isLoading, setLoading] = useState<boolean>(false);

  const {
    addImageDocument,
    setAddImageDocument,
    setShowAddImageDocumentModal,
    setImagesTranscribed,
    addImagesToDocument,
    resetAddImageDocument,
    setImagesTranscribing,
  } = useDocumentStore();
  const {
    image_limits,
    lifetime_credits,
    monthly_credits,
    numberOfImages,
    fetchSubscriptionData,
    setCreditsWarningModal,
    setStorageWarningModal,
  } = useSubscriptionStore();
  const shouldSubmit = useMemo(() => {
    return (
      (addImageDocument?.modalStage === AddImageDocumentStage.UploadImage &&
        !addImageDocument?.selectedImages.size) ||
      addImageDocument?.modalStage === AddImageDocumentStage.Confirmation
    );
  }, [addImageDocument?.modalStage, addImageDocument?.selectedImages.size]);

  const disableNext = useMemo(() => {
    const currentStage = addImageDocument?.modalStage;
    if (currentStage === AddImageDocumentStage.UploadImage) {
      return !addImageDocument?.images.length;
    }
    return false;
  }, [addImageDocument?.images, addImageDocument?.modalStage]);

  const updateStage = useCallback(
    (stage: AddImageDocumentStage) => {
      if (!addImageDocument) return;
      setAddImageDocument({ ...addImageDocument, modalStage: stage });
    },
    [addImageDocument, setAddImageDocument],
  );

  const closeModalAndReset = useCallback(() => {
    setShowAddImageDocumentModal(false);
    if (!addImageDocument) return;
    resetAddImageDocument();
  }, [addImageDocument, resetAddImageDocument, setShowAddImageDocumentModal]);

  const handleAddTranscribedImage = useCallback(
    async (selectedImages: Map<string, File>, images: Image[]) => {
      try {
        setLoading(true);

        const imagesIds: string[] = images
          .map((image) =>
            image.image_name
              ? selectedImages.has(image.image_name)
                ? image.id
                : null
              : null,
          )
          .filter((id) => id !== null) as string[];

        const imageIdsTranscribing = await transcribe({
          imageIds: imagesIds,
        });
        setImagesTranscribing(imageIdsTranscribing);
      } catch (error) {
        console.error(error);
      } finally {
        fetchSubscriptionData();
        setLoading(false);
      }
    },
    [setImagesTranscribed, fetchSubscriptionData],
  );

  const handleAddImage = useCallback(async () => {
    if (!addImageDocument) return;
    try {
      setLoading(true);

      // Make sure user has enough credits and storage limit
      const cost = addImageDocument.selectedImages.size * TRANSCRIBE_COST;
      const currentCredits = monthly_credits + lifetime_credits;
      const allowedImages = image_limits - numberOfImages;

      if (currentCredits < cost) {
        setShowAddImageDocumentModal(false);
        setCreditsWarningModal(true);
        return;
      }

      if (allowedImages < addImageDocument.images.length) {
        setShowAddImageDocumentModal(false);
        setStorageWarningModal(true);
        return;
      }

      // Create the batch of images.
      const imageNames: string[] = addImageDocument.images.map(
        (image) => image.name,
      );
      // TODO(jaw): Sort out this typing.
      const newImages: Image[] | undefined = await createImages(
        addImageDocument.selectedDocument?.id.toString() ?? "",
        imageNames,
      );
      if (!newImages) {
        closeModalAndReset();
        return;
      }
      addImagesToDocument(
        addImageDocument.selectedDocument?.id.toString() ?? "",
        newImages,
      );

      // Add images to upload queue.
      // ATTN: The BE must guarantee the order of IDs matches the order of imageNames/files, otherwise this will
      // break.
      if (imageNames.length !== newImages.length) {
        throw new Error(
          "Number of created images does not match number of uploaded files",
        );
      }

      const uploadData: {
        imageId: string;
        file: File;
        documentId: string;
        documentName: string;
        transcribe: boolean;
      }[] = addImageDocument.images.map((image, index) => ({
        imageId: newImages![index].id,
        file: image,
        documentId: addImageDocument.selectedDocument?.id || "",
        documentName: addImageDocument.selectedDocument?.document_name || "",
        transcribe: addImageDocument.selectedImages.has(image.name),
      }));

      // Add images to upload queue instead of uploading all at once
      const { addTasks } = useUploadQueueStore.getState();
      addTasks(uploadData);

      closeModalAndReset();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [
    addImageDocument,
    closeModalAndReset,
    handleAddTranscribedImage,
    image_limits,
    lifetime_credits,
    monthly_credits,
    numberOfImages,
    setCreditsWarningModal,
    setStorageWarningModal,
    setShowAddImageDocumentModal,
  ]);

  const handleNext = useCallback(async () => {
    const currentStage = addImageDocument?.modalStage;
    let nextStage = AddImageDocumentStage.UploadImage;
    switch (currentStage) {
      case AddImageDocumentStage.UploadImage:
        if (shouldSubmit) {
          await handleAddImage();
          return;
        }
        nextStage = AddImageDocumentStage.Confirmation;
        break;
      case AddImageDocumentStage.Confirmation:
        await handleAddImage();
        return;
    }
    updateStage(nextStage);
  }, [addImageDocument?.modalStage, handleAddImage, shouldSubmit, updateStage]);

  const handlePrevious = useCallback(() => {
    const currentStage = addImageDocument?.modalStage;
    let previousStage = AddImageDocumentStage.UploadImage;
    if (currentStage === AddImageDocumentStage.Confirmation) {
      previousStage = AddImageDocumentStage.UploadImage;
    }
    updateStage(previousStage);
  }, [addImageDocument?.modalStage, updateStage]);

  return (
    <div className={classNames("flex justify-between")}>
      <Button
        disabled={
          addImageDocument?.modalStage === AddImageDocumentStage.UploadImage
        }
        variant={"outline"}
        onClick={handlePrevious}
        className={classNames("px-5 py-2.5 text-sm")}
      >
        Back
      </Button>
      <Button
        disabled={isLoading || disableNext}
        className={classNames("px-5 py-2.5 text-sm")}
        onClick={handleNext}
      >
        {shouldSubmit ? "Confirm" : "Next"}
      </Button>
    </div>
  );
};
