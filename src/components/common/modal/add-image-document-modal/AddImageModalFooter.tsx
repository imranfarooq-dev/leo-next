import classNames from "classnames";
import { Button } from "@/components/ui/Button";
import {
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  useMemo,
  useState,
} from "react";
import { useAuth } from "@clerk/nextjs";
import { AddImageDocumentStage, TRANSCRIBE_COST } from "@/shared/constants";
import { addImageToDocument as addImageToDocumentService } from "@/services/image-service";
import { ImageSummary } from "@/types/dashboard";
import { transcribeImage } from "@/services/ai-service";
import { useSubscriptionStore } from "@/stores/useSubscriptionStore";
import { useDocumentStore } from "@/stores/useDocumentStore";

type Props = {};

export const AddImageModalFooter: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  const [isLoading, setLoading] = useState<boolean>(false);

  const {
    addImageDocument,
    showDocumentMetadata,
    setAddImageDocument,
    setShowAddImageDocumentModal,
    setImagesTranscribed,
    addImagesToDocument,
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
  const { getToken } = useAuth();

  const shouldSubmit = useMemo(() => {
    return (
      (addImageDocument?.modalStage === AddImageDocumentStage.UploadImage &&
        !addImageDocument?.selectedImages.size) ||
      addImageDocument?.modalStage === AddImageDocumentStage.Confirmation
    );
  }, [addImageDocument?.modalStage, addImageDocument?.selectedImages.size]);

  const disableNext = useMemo(() => {
    console.log("Disable next", addImageDocument);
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
    setAddImageDocument({
      ...addImageDocument,
      modalStage: AddImageDocumentStage.UploadImage,
    });
  }, [addImageDocument, setAddImageDocument, setShowAddImageDocumentModal]);

  const handleAddTranscribedImage = useCallback(
    async (selectedImages: Map<string, File>, images: ImageSummary[]) => {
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

        const token = await getToken();
        if (!token || !showDocumentMetadata) return;

        const transcribedImageIds: string[] = await transcribeImage(token, {
          imageIds: imagesIds,
        });

        setImagesTranscribed(transcribedImageIds);
      } catch (error) {
        console.error(error);
      } finally {
        const token = await getToken();
        if (!token) return;
        fetchSubscriptionData(token);
        setLoading(false);
      }
    },
    [
      setImagesTranscribed,
      fetchSubscriptionData,
      getToken,
      showDocumentMetadata,
    ],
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

      const token = await getToken();
      if (!token) return;

      const formData = new FormData();
      formData.append(
        "document_id",
        addImageDocument.selectedDocument?.id.toString() ?? "",
      );

      // Appending image to FormData
      addImageDocument.images.forEach((file) => {
        formData.append("files", file);
      });

      const addedImages: ImageSummary[] | undefined =
        await addImageToDocumentService(token, formData);

      if (!addedImages) {
        closeModalAndReset();
        return;
      }

      // Handle transcription if there are selected images
      if (addImageDocument.selectedImages.size) {
        handleAddTranscribedImage(addImageDocument.selectedImages, addedImages);
      }

      if (addImageDocument.selectedDocument) {
        addImagesToDocument(addImageDocument.selectedDocument.id, addedImages);
      }
      closeModalAndReset();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [
    addImageDocument,
    addImagesToDocument,
    closeModalAndReset,
    getToken,
    handleAddTranscribedImage,
    image_limits,
    lifetime_credits,
    monthly_credits,
    numberOfImages,
    setCreditsWarningModal,
    setStorageWarningModal,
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
