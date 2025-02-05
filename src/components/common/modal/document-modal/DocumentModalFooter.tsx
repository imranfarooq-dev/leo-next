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
import { AddDocumentStage, TRANSCRIBE_COST } from "@/shared/constants";
import { DocumentAction, SubscriptionAction } from "@/contexts/actions";
import { addDocument as addNewDocument } from "@/services/document-service";
import { Document } from "@/types/dashboard";
import { transcribeImage } from "@/services/ai-service";
import { useSubscriptionContext } from "@/contexts/useSubscriptionContext";

type Props = {};

export const DocumentModalFooter: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  const [isLoading, setLoading] = useState<boolean>(false);

  const {
    state: { documents, addDocument },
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
      dispatch({
        type: DocumentAction.SetAddDocument,
        payload: { ...addDocument, modalStage: stage },
      });
    },
    [addDocument, dispatch],
  );

  const closeModalAndReset = useCallback(() => {
    dispatch({ type: DocumentAction.SetShowAddDocumentModal, payload: false });
    dispatch({ type: DocumentAction.ResetAddDocument });
  }, [dispatch]);

  const handleAddTranscribedImage = useCallback(
    async (selectedImages: Map<string, File>, document: Document) => {
      try {
        setLoading(true);

        const imagesIds: string[] = document.images
          .map((image) =>
            image.image_name
              ? selectedImages.has(image.image_name)
                ? image.id
                : null
              : null,
          )
          .filter((id) => id !== null) as string[];

        const token = await getToken();
        if (!token) return;

        const transcribedImagesDocuments: Document[] = await transcribeImage(
          token,
          {
            imageIds: imagesIds,
          },
        );

        // TODO: FIXME
        // TODO(jaw)
        dispatch({
          type: DocumentAction.SetDocument,
          payload: [...documents, ...transcribedImagesDocuments],
        });
      } catch (error) {
        console.error(error);
      } finally {
        fetchSubscriptionStatusInfo();
        setLoading(false);
      }
    },
    [dispatch, documents, fetchSubscriptionStatusInfo, getToken],
  );

  const handleAddDocument = useCallback(async () => {
    try {
      setLoading(true);

      const formData = new FormData();

      // Make Sure user have enough credits and storage limit
      const cost = addDocument.selectedImages.size * TRANSCRIBE_COST;
      const currentCredits = credits.monthly_credits + credits.lifetime_credits;
      const allowedImages = credits.image_limits - numberOfImages;

      if (currentCredits < cost) {
        dispatch({
          type: DocumentAction.SetShowAddDocumentModal,
          payload: false,
        });
        subscriptionDispatch({
          type: SubscriptionAction.SetCreditsWarningModal,
          payload: true,
        });
        return;
      }

      if (allowedImages < addDocument.images.length) {
        dispatch({
          type: DocumentAction.SetShowAddDocumentModal,
          payload: false,
        });
        subscriptionDispatch({
          type: SubscriptionAction.SetStorageWarningModal,
          payload: true,
        });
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

      const documentAdded = await addNewDocument(token, formData);

      if (!documentAdded) {
        closeModalAndReset();
        return;
      }

      if (addDocument.selectedImages.size) {
        handleAddTranscribedImage(addDocument.selectedImages, documentAdded);
      }

      dispatch({
        type: DocumentAction.SetDocument,
        payload: [...documents, documentAdded],
      });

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
    credits.image_limits,
    credits.lifetime_credits,
    credits.monthly_credits,
    dispatch,
    documents,
    getToken,
    handleAddTranscribedImage,
    numberOfImages,
    subscriptionDispatch,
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
