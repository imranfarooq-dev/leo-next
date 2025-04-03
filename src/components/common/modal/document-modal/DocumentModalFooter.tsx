import classNames from "classnames";
import { Button } from "@/components/ui/Button";
import {
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  useMemo,
  useState,
} from "react";
import { AddDocumentStage, TRANSCRIBE_COST } from "@/shared/constants";
import { addDocument as addNewDocumentService } from "@/services/document-service";
import { Document } from "@/types/dashboard";
import { transcribe } from "@/services/ai-service";
import { useSubscriptionStore } from "@/stores/useSubscriptionStore";
import { useDocumentStore } from "@/stores/useDocumentStore";
import { useUploadQueueStore } from "@/stores/useUploadQueueStore";
import { createImages } from "@/services/image-service";
import { Image } from "@/types/dashboard";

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
    addNewDocument,
    setImagesTranscribing,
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
    async (selectedImages: Map<string, File>, document: Document) => {
      try {
        setLoading(true);

        // TODO: Avoid this step. When we make a document, the BE should have an option for transcribing it.
        const imagesIds: string[] = document.images
          .map((image) =>
            image.image_name
              ? selectedImages.has(image.image_name)
                ? image.id
                : null
              : null,
          )
          .filter((id) => id !== null) as string[];

        // TODO(jaw): Set images transcribing in the right order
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
    [fetchSubscriptionData],
  );

  const handleAddDocument = useCallback(async () => {
    try {
      setLoading(true);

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

      const document: Document | undefined = await addNewDocumentService({
        list_ids: addDocument.selectedLists,
        document_name: addDocument.documentDetail?.document_name,
        creator_name: addDocument.documentDetail?.creator_name,
        date: addDocument.documentDetail?.date,
        archive: addDocument.additionalDocumentDetail.archive,
        collection: addDocument.additionalDocumentDetail.collection,
        box: addDocument.additionalDocumentDetail.box,
        folder: addDocument.additionalDocumentDetail.folder,
        identifier: addDocument.additionalDocumentDetail.identifier,
        rights: addDocument.documentDetail?.rights,
      });

      if (!document) {
        closeModalAndReset();
        return;
      }
      addNewDocument(document);

      // Create the batch of images.
      const imageNames: string[] = addDocument.images.map(
        (image) => image.name,
      );
      const newImages: Image[] | undefined = await createImages(
        document.id,
        imageNames,
      );
      if (!newImages) {
        closeModalAndReset();
        return;
      }
      addImagesToDocument(document.id, newImages);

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
      }[] = addDocument.images.map((image, index) => ({
        imageId: newImages![index].id,
        file: image,
        documentId: document.id,
        documentName: document.document_name,
        transcribe: addDocument.selectedImages.has(image.name),
      }));

      const { addTasks } = useUploadQueueStore.getState();
      addTasks(uploadData);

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
    handleAddTranscribedImage,
    image_limits,
    lifetime_credits,
    monthly_credits,
    numberOfImages,
    setCreditsWarningModal,
    setStorageWarningModal,
    addNewDocument,
    setShowAddDocumentModal,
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
