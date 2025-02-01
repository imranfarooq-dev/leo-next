import classNames from "classnames";
import { Checkbox } from "@/components/ui/Checkbox";
import { Button } from "@/components/ui/Button";
import Image from "next/image";
import MutedTranscript from "@/assets/icon/muted-transcribe.svg";
import MutedExport from "@/assets/icon/muted-export.svg";
import { useTableContext } from "@/contexts/useTableContext";
import { useAuth } from "@clerk/nextjs";
import {
  FunctionComponent,
  MutableRefObject,
  PropsWithChildren,
  useCallback,
  useState,
} from "react";
import { Document, Image as ImageType } from "@/types/dashboard";
import { imageUrlToFile } from "@/shared/utils/imageHelper";
import { transcribeImage } from "@/services/ai-service";
import { bulkUpdateDocumentTranscription } from "@/services/transcription-service";
import { DocumentAction, SubscriptionAction } from "@/contexts/actions";
import { handleDocumentExport } from "@/services/gotenberg-service";
import { useDocumentContext } from "@/contexts/useDocumentContext";
import { Table } from "@tanstack/react-table";
import { downloadZipFromResponse } from "@/shared/utils";
import { TRANSCRIBE_COST, TranscriptionStatus } from "@/shared/constants";
import { useSubscriptionContext } from "@/contexts/useSubscriptionContext";
import { ConfirmationModal } from "@/components/common/modal/confirmation-modal";

type Props = {
  tableRef: MutableRefObject<Table<Document> | null>;
};

export const DocumentTableHeader: FunctionComponent<
  PropsWithChildren<Props>
> = ({ tableRef }) => {
  const [showAlreadyTranscribedModal, setAlreadyTranscribedModal] = useState<
    string | null
  >(null);

  const {
    state: { selectedDocuments },
  } = useTableContext();

  const {
    state: { documents },
    dispatch,
  } = useDocumentContext();
  const {
    state: { credits },
    dispatch: subscriptionDispatch,
    fetchSubscriptionStatusInfo,
  } = useSubscriptionContext();

  const { getToken } = useAuth();

  const toggleAllPageRows = useCallback(() => {
    tableRef.current?.getToggleAllPageRowsSelectedHandler();
  }, [tableRef]);

  const handleTranscribeSelectedDocument = useCallback(async () => {
    try {
      if (!tableRef.current) return;

      // Close Already Transcribe modal if already open
      setAlreadyTranscribedModal(null);

      const token = await getToken();
      if (!token) return;

      // Get selected rows and map them to documents
      const selectedRows: Document[] = tableRef.current
        .getSelectedRowModel()
        .rows.map((row) => row.original);

      // Filter non-transcribed images
      const nonTranscribedImages: ImageType[] = selectedRows.flatMap(
        (document) =>
          document.images.filter(
            (image) =>
              !(
                image?.transcriptions?.current_transcription_text ??
                image?.transcriptions?.ai_transcription_text
              ),
          ),
      );

      const nonTranscribedImageIds = nonTranscribedImages.map(
        (image) => image.id,
      );

      const transcribedImagesDocuments = await transcribeImage(token, {
        imageIds: nonTranscribedImageIds,
      });

      const transcribedImagesDocumentsMap = new Map(
        transcribedImagesDocuments.map((document) => [document.id, document]),
      );

      const updatedDocuments = documents.map(
        (document) =>
          transcribedImagesDocumentsMap.get(document.id) ?? document,
      );

      // TODO: FIXME
      // TODO(jaw)
      dispatch({ type: DocumentAction.SetDocument, payload: updatedDocuments });
    } catch (error) {
      console.error(error);
    } finally {
      fetchSubscriptionStatusInfo();
    }
  }, [dispatch, documents, fetchSubscriptionStatusInfo, getToken, tableRef]);

  const handleTranscription = useCallback(() => {
    if (!tableRef.current) return;

    // Get selected rows and map them to documents
    const selectedRows: Document[] = tableRef.current
      .getSelectedRowModel()
      .rows.map((row) => row.original);

    // Filter non-transcribed images
    const nonTranscribedImages: ImageType[] = selectedRows.flatMap((document) =>
      document.images.filter(
        (image) =>
          !(
            image?.transcriptions?.current_transcription_text ??
            image?.transcriptions?.ai_transcription_text
          ),
      ),
    );

    // Make Sure user have enough credits and storage limit
    const totalImages = selectedRows.flatMap((document) =>
      document.images.map((image) => image),
    ).length;
    const imageToBeTranscribed = nonTranscribedImages.length;
    const cost = imageToBeTranscribed * TRANSCRIBE_COST;
    const currentCredits = credits.monthly_credits + credits.lifetime_credits;

    if (currentCredits < cost) {
      subscriptionDispatch({
        type: SubscriptionAction.SetCreditsWarningModal,
        payload: true,
      });
      return;
    }

    if (totalImages !== imageToBeTranscribed) {
      setAlreadyTranscribedModal(
        `You have selected ${totalImages} images. ${totalImages - imageToBeTranscribed} are already transcribed. This action will transcribe ${imageToBeTranscribed} images. Would you like to proceed?`,
      );
      return;
    }

    handleTranscribeSelectedDocument();
  }, [
    handleTranscribeSelectedDocument,
    credits.lifetime_credits,
    credits.monthly_credits,
    subscriptionDispatch,
    tableRef,
  ]);

  const handleExportSelectedDocument = useCallback(async () => {
    try {
      if (!tableRef.current) return;

      const token = await getToken();
      if (!token) return;

      // Get selected rows and map them to documents
      const selectedRows: Document[] = tableRef.current
        .getSelectedRowModel()
        .rows.map((row) => row.original);

      const documentIds = selectedRows.map((document) => document.id);

      // Send request to the backend to generate multiple PDFs
      const response = await handleDocumentExport(token, documentIds);

      if (!response) return;

      const blob = new Blob([response.data], { type: "application/zip" });

      downloadZipFromResponse(blob);
    } catch (error) {
      console.error(error);
    }
  }, [getToken, tableRef]);

  return (
    <div className={classNames("flex items-center justify-between pl-3")}>
      <Checkbox
        id={"select-table"}
        label={`${Object.keys(selectedDocuments).length} selected`}
        checked={!!Object.keys(selectedDocuments).length}
        onChange={toggleAllPageRows}
        onClick={tableRef.current?.getToggleAllPageRowsSelectedHandler()}
      />
      <p className={classNames("text-sm text-muted-foreground")}>
        {`${documents.length} item${documents.length > 1 ? "s" : ""} in this view`}
      </p>
      <div className={classNames("flex gap-4")}>
        <Button
          disabled={!Object.keys(selectedDocuments).length}
          onClick={handleTranscription}
          variant={"outline"}
          className={classNames("flex items-center gap-1.5 px-5 text-sm")}
        >
          <Image src={MutedTranscript} alt={"muted-transcript-icon"} />
          Transcribe
        </Button>
        <Button
          onClick={handleExportSelectedDocument}
          disabled={!Object.keys(selectedDocuments).length}
          variant={"outline"}
          className={classNames("flex items-center gap-1.5 px-5 text-sm")}
        >
          <Image src={MutedExport} alt={"muted-transcript-icon"} />
          Export
        </Button>
        <ConfirmationModal
          showIcon={true}
          heading={"We’ve already transcribed some of your images"}
          description={showAlreadyTranscribedModal!}
          primaryButton={{
            label: "Transcribe",
            buttonVariant: "default",
            onClick: handleTranscribeSelectedDocument,
          }}
          secondaryButton={{
            label: "Cancel",
            onClick: () => setAlreadyTranscribedModal(null),
          }}
          isOpen={!!showAlreadyTranscribedModal}
          handleClose={() => setAlreadyTranscribedModal(null)}
        />
      </div>
    </div>
  );
};
