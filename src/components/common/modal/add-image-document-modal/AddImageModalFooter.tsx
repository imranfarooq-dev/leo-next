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
import { useDocumentContext } from "@/contexts/useDocumentContext";
import { AddImageDocumentStage, TRANSCRIBE_COST } from "@/shared/constants";
import { DocumentAction, SubscriptionAction } from "@/contexts/actions";
import { addImageToDocument } from "@/services/image-service";
import { Document, Image } from "@/types/dashboard";
import { transcribeImage } from "@/services/ai-service";
import { useSubscriptionContext } from "@/contexts/useSubscriptionContext";

type Props = {};

export const AddImageModalFooter: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  const [isLoading, setLoading] = useState<boolean>(false);

  const {
    state: { documents, addImageDocument, showDocumentMetadata },
    dispatch,
  } = useDocumentContext();
  const {
    state: { credits, numberOfImages },
    dispatch: subscriptionDispatch,
    fetchSubscriptionStatusInfo,
  } = useSubscriptionContext();
  const { getToken } = useAuth();

  const shouldSubmit = useMemo(() => {
    return (
      (addImageDocument.modalStage === AddImageDocumentStage.UploadImage &&
        !addImageDocument.selectedImages.size) ||
      addImageDocument.modalStage === AddImageDocumentStage.Confirmation
    );
  }, [addImageDocument.modalStage, addImageDocument.selectedImages.size]);

  const disableNext = useMemo(() => {
    const currentStage = addImageDocument.modalStage;
    if (currentStage === AddImageDocumentStage.UploadImage) {
      return !addImageDocument.images.length;
    }
    return false;
  }, [addImageDocument]);

  const updateStage = useCallback(
    (stage: AddImageDocumentStage) => {
      dispatch({
        type: DocumentAction.SetAddImageDocument,
        payload: { ...addImageDocument, modalStage: stage },
      });
    },
    [addImageDocument, dispatch],
  );

  const closeModalAndReset = useCallback(() => {
    dispatch({
      type: DocumentAction.SetShowAddImageDocumentModal,
      payload: false,
    });
    dispatch({ type: DocumentAction.ResetAddImageDocument });
  }, [dispatch]);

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

        const token = await getToken();
        if (!token || !showDocumentMetadata) return;

        const transcribedImagesDocuments: Document[] = await transcribeImage(
          token,
          {
            imageIds: imagesIds,
          },
        );

        // Update document state
        const updatedDocument = transcribedImagesDocuments?.find(
          (document) => document.id === showDocumentMetadata.id,
        );

        const newDocuments = documents?.map((document) =>
          document.id === updatedDocument?.id ? updatedDocument : document,
        );

        // TODO: FIXME
        // TODO_(jaw)
        dispatch({
          type: DocumentAction.SetShowDocumentMetadata,
          payload: updatedDocument as Document,
        });
        dispatch({
          type: DocumentAction.SetDocument,
          payload: newDocuments as Document[],
        });
      } catch (error) {
        console.error(error);
      } finally {
        fetchSubscriptionStatusInfo();
        setLoading(false);
      }
    },
    [
      dispatch,
      documents,
      fetchSubscriptionStatusInfo,
      getToken,
      showDocumentMetadata,
    ],
  );

  const handleAddImage = useCallback(async () => {
    if (!addImageDocument) return;
    try {
      setLoading(true);

      // Make Sure user have enough credits and storage limit
      const cost = addImageDocument.selectedImages.size * TRANSCRIBE_COST;
      const currentCredits = credits.monthly_credits + credits.lifetime_credits;
      const allowedImages = credits.image_limits - numberOfImages;

      if (currentCredits < cost) {
        dispatch({
          type: DocumentAction.SetShowAddImageDocumentModal,
          payload: false,
        });
        subscriptionDispatch({
          type: SubscriptionAction.SetCreditsWarningModal,
          payload: true,
        });
        return;
      }

      if (allowedImages < addImageDocument.images.length) {
        dispatch({
          type: DocumentAction.SetShowAddImageDocumentModal,
          payload: false,
        });
        subscriptionDispatch({
          type: SubscriptionAction.SetStorageWarningModal,
          payload: true,
        });
        return;
      }

      const token = await getToken();
      if (!token) return;

      const formData = new FormData();
      formData.append(
        "document_id",
        addImageDocument.selectedDocument.id.toString(),
      );

      // Appending image to FormData
      addImageDocument.images.forEach((file) => {
        formData.append("files", file);
      });

      const addedImages: Image[] | undefined = await addImageToDocument(
        token,
        formData,
      );

      if (!addedImages) {
        closeModalAndReset();
        return;
      }

      // Handle transcription if there are selected images
      if (addImageDocument.selectedImages.size) {
        handleAddTranscribedImage(addImageDocument.selectedImages, addedImages);
      }

      // Update document with newly added images
      const updatedDocument: Document = {
        ...addImageDocument.selectedDocument,
        images: [
          ...addImageDocument.selectedDocument.images,
          ...(addedImages as Image[]),
        ],
      };

      const updatedDocuments = documents.map((document) =>
        document.id === updatedDocument.id ? updatedDocument : document,
      );

      dispatch({ type: DocumentAction.SetDocument, payload: updatedDocuments });
      dispatch({
        type: DocumentAction.SetShowDocumentMetadata,
        payload: updatedDocument,
      });

      closeModalAndReset();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [
    addImageDocument,
    closeModalAndReset,
    credits,
    dispatch,
    documents,
    getToken,
    handleAddTranscribedImage,
    numberOfImages,
    subscriptionDispatch,
  ]);

  const handleNext = useCallback(async () => {
    const currentStage = addImageDocument.modalStage;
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
  }, [addImageDocument.modalStage, handleAddImage, shouldSubmit, updateStage]);

  const handlePrevious = useCallback(() => {
    const currentStage = addImageDocument.modalStage;
    let previousStage = AddImageDocumentStage.UploadImage;
    if (currentStage === AddImageDocumentStage.Confirmation) {
      previousStage = AddImageDocumentStage.UploadImage;
    }
    updateStage(previousStage);
  }, [addImageDocument.modalStage, updateStage]);

  return (
    <div className={classNames("flex justify-between")}>
      <Button
        disabled={
          addImageDocument.modalStage === AddImageDocumentStage.UploadImage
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
