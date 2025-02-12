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
import { AddDocumentStage, TRANSCRIBE_COST } from "@/shared/constants";
import {
  addDocument as addNewDocumentService,
  fetchDocumentById,
} from "@/services/document-service";
import { Document, DocumentSummary } from "@/types/dashboard";
import { transcribeImage } from "@/services/ai-service";
import { useSubscriptionStore } from "@/stores/useSubscriptionStore";
import { useDocumentStore } from "@/stores/useDocumentStore";

type Props = {};

export const DocumentModalFooter: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  const [isLoading, setLoading] = useState<boolean>(false);

  const {
    addDocument,
    setShowAddDocumentModal,
    setAddDocument,
    resetAddDocument,
    setImagesTranscribed,
    addNewDocument,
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
      (addDocument.modalStage === AddDocumentStage.DocumentDetail &&
        !addDocument.selectedImages.size) ||
      addDocument.modalStage === AddDocumentStage.Confirmation
    );
  }, [addDocument.modalStage, addDocument.selectedImages.size]);

  const disableNext = useMemo(() => {
    const currentStage = addDocument.modalStage;
    if (currentStage === AddDocumentStage.UploadImage) {
      return !addDocument.images.length;
    }
    if (currentStage === AddDocumentStage.DocumentDetail) {
      return !addDocument.documentDetail?.document_name;
    }
    return false;
  }, [addDocument]);

  const updateStage = useCallback(
    (stage: AddDocumentStage) => {
      setAddDocument({ ...addDocument, modalStage: stage });
    },
    [addDocument, setAddDocument],
  );

  const closeModalAndReset = useCallback(() => {
    setShowAddDocumentModal(false);
    resetAddDocument();
  }, [resetAddDocument, setShowAddDocumentModal]);

  const handleAddTranscribedImage = useCallback(
    async (
      selectedImages: Map<string, File>,
      documentSummary: DocumentSummary,
    ) => {
      try {
        setLoading(true);

        const token = await getToken();
        if (!token) return;

        // TODO: Avoid this step. When we make a document, the BE should have an option for transcribing it.

        const document: Document | undefined = await fetchDocumentById(
          token,
          documentSummary.id,
        );
        if (!document) return;

        const imagesIds: string[] = document.images
          .map((image) =>
            image.image_name
              ? selectedImages.has(image.image_name)
                ? image.id
                : null
              : null,
          )
          .filter((id) => id !== null) as string[];

        const transcribedImageIds: string[] = await transcribeImage(token, {
          imageIds: imagesIds,
        });

        // The document is not yet in the store, not sure what we need to do here.
        // setImagesTranscribed(transcribedImageIds);
      } catch (error) {
        console.error(error);
      } finally {
        const token = await getToken();
        if (!token) return;
        fetchSubscriptionData(token);
        setLoading(false);
      }
    },
    [setImagesTranscribed, fetchSubscriptionData, getToken],
  );

  const handleAddDocument = useCallback(async () => {
    try {
      setLoading(true);

      const formData = new FormData();

      // Make Sure user have enough credits and storage limit
      const cost = addDocument.selectedImages.size * TRANSCRIBE_COST;
      const currentCredits = monthly_credits + lifetime_credits;
      const allowedImages = image_limits - numberOfImages;

      if (currentCredits < cost) {
        setShowAddDocumentModal(false);
        setCreditsWarningModal(true);
        return;
      }

      if (allowedImages < addDocument.images.length) {
        setShowAddDocumentModal(false);
        setStorageWarningModal(true);
        return;
      }

      // Appending document detail to from data
      const documentDetail = addDocument.documentDetail as Record<string, any>;
      for (const key in documentDetail) {
        if (addDocument.documentDetail.hasOwnProperty(key)) {
          formData.append(key, documentDetail[key]);
        }
      }

      // Appending additional document detail to from data
      const additionalDocumentDetail =
        addDocument.additionalDocumentDetail as Record<string, any>;
      for (const key in additionalDocumentDetail) {
        if (addDocument.additionalDocumentDetail.hasOwnProperty(key)) {
          formData.append(key, additionalDocumentDetail[key]);
        }
      }

      addDocument.selectedLists.map((list_id) =>
        formData.append("list_ids", String(list_id)),
      );

      // Appending image to FormData
      addDocument.images.forEach((file) => {
        formData.append("files", file);
      });

      const token = await getToken();

      if (!token) return;

      const documentAdded: DocumentSummary | undefined =
        await addNewDocumentService(token, formData);

      if (!documentAdded) {
        closeModalAndReset();
        return;
      }

      if (addDocument.selectedImages.size) {
        handleAddTranscribedImage(addDocument.selectedImages, documentAdded);
      }

      addNewDocument(documentAdded);
      closeModalAndReset();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [
    addDocument.additionalDocumentDetail,
    addDocument.documentDetail,
    addDocument.images,
    addDocument.selectedImages,
    addDocument.selectedLists,
    closeModalAndReset,
    getToken,
    handleAddTranscribedImage,
    image_limits,
    lifetime_credits,
    monthly_credits,
    numberOfImages,
    setCreditsWarningModal,
    setStorageWarningModal,
    addNewDocument,
  ]);

  const handleNext = useCallback(async () => {
    const currentStage = addDocument.modalStage;
    let nextStage = AddDocumentStage.UploadImage;
    switch (currentStage) {
      case AddDocumentStage.UploadImage:
        nextStage = AddDocumentStage.DocumentDetail;
        break;
      case AddDocumentStage.DocumentDetail:
        if (shouldSubmit) {
          await handleAddDocument();
          return;
        }
        nextStage = AddDocumentStage.Confirmation;
        break;
      case AddDocumentStage.Confirmation:
        await handleAddDocument();
        return;
    }
    updateStage(nextStage);
  }, [addDocument.modalStage, handleAddDocument, shouldSubmit, updateStage]);

  const handlePrevious = useCallback(() => {
    const currentStage = addDocument.modalStage;
    let previousStage = AddDocumentStage.UploadImage;
    switch (currentStage) {
      case AddDocumentStage.Confirmation:
        previousStage = AddDocumentStage.DocumentDetail;
        break;
      case AddDocumentStage.DocumentDetail:
        previousStage = AddDocumentStage.UploadImage;
        break;
    }
    updateStage(previousStage);
  }, [addDocument.modalStage, updateStage]);

  return (
    <div className={classNames("flex justify-between")}>
      <Button
        disabled={addDocument.modalStage === AddDocumentStage.UploadImage}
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
