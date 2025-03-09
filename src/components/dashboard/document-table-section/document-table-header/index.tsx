import classNames from "classnames";
import { Checkbox } from "@/components/ui/Checkbox";
import { Button } from "@/components/ui/Button";
import Image from "next/image";
import MutedTranscript from "@/assets/icon/muted-transcribe.svg";
import MutedExport from "@/assets/icon/muted-export.svg";
import { useAuth } from "@clerk/nextjs";
import {
  FunctionComponent,
  MutableRefObject,
  PropsWithChildren,
  ReactNode,
  useCallback,
  useState,
} from "react";
import { Document, Image as ImageType } from "@/types/dashboard";
import { transcribe, fetchTranscribableImages } from "@/services/ai-service";
import { handleDocumentExport } from "@/services/gotenberg-service";
import { Table } from "@tanstack/react-table";
import { downloadZipFromResponse } from "@/shared/utils";
import { TRANSCRIBE_COST } from "@/shared/constants";
import { useSubscriptionStore } from "@/stores/useSubscriptionStore";
import { ConfirmationModal } from "@/components/common/modal/confirmation-modal";
import { useTableStore } from "@/stores/useTableStore";
import { useDocumentStore } from "@/stores/useDocumentStore";
import { fetchDocumentById } from "@/services/document-service";

type Props = {
  tableRef: MutableRefObject<Table<Document> | null>;
};

export const DocumentTableHeader: FunctionComponent<
  PropsWithChildren<Props>
> = ({ tableRef }) => {
  const [showAlreadyTranscribedModal, setAlreadyTranscribedModal] =
    useState<ReactNode | null>(null);
  const [showNoImagesToTranscribeModal, setNoImagesToTranscribeModal] =
    useState<ReactNode | null>(null);

  const { selectedDocuments } = useTableStore();
  const { documentSummaries, setImagesTranscribed, setImagesTranscribing } =
    useDocumentStore();

  const {
    lifetime_credits,
    monthly_credits,
    fetchSubscriptionData,
    setCreditsWarningModal,
  } = useSubscriptionStore();

  const { getToken } = useAuth();

  const toggleAllPageRows = useCallback(() => {
    tableRef.current?.getToggleAllPageRowsSelectedHandler();
  }, [tableRef]);

  const handleTranscribeSelectedDocument = useCallback(async () => {
    try {
      if (!tableRef.current) return;

      // Close Already Transcribe modal if already open
      setAlreadyTranscribedModal(null);
      setNoImagesToTranscribeModal(null);
      const token = await getToken();
      if (!token) return;

      // Get selected rows and map them to documents
      const selectedRows: Document[] = tableRef.current
        .getSelectedRowModel()
        .rows.map((row) => row.original);

      const documentIds = selectedRows.map((doc) => doc.id);

      // TODO(jaw): Set images transcribing in the right order
      const imageIdsTranscribing = await transcribe(token, {
        documentIds: documentIds,
      });
      setImagesTranscribing(imageIdsTranscribing);
    } catch (error) {
      console.error(error);
    } finally {
      const token = await getToken();
      if (!token) return;
      fetchSubscriptionData(token);
    }
  }, [fetchSubscriptionData, getToken, tableRef]);

  const handleTranscription = useCallback(async () => {
    if (!tableRef.current) return;

    // Get selected rows and map them to documents
    const selectedRows: Document[] = tableRef.current
      .getSelectedRowModel()
      .rows.map((row) => row.original);

    const token = await getToken();
    if (!token) return;

    const documentIds = selectedRows.map((doc) => doc.id);
    const transcribableImageIds = await fetchTranscribableImages(token, {
      documentIds,
    });

    // Make Sure user have enough credits and storage limit
    const totalImages = selectedRows.reduce(
      (acc, doc) => acc + doc.images.length,
      0,
    );
    const imageToBeTranscribed = transcribableImageIds.length;
    const cost = imageToBeTranscribed * TRANSCRIBE_COST;
    const currentCredits = monthly_credits + lifetime_credits;

    if (currentCredits < cost) {
      setCreditsWarningModal(true);
      return;
    }

    if (totalImages !== imageToBeTranscribed) {
      if (imageToBeTranscribed === 0) {
        setNoImagesToTranscribeModal(
          <>
            {totalImages === 1
              ? "You have selected 1 image, which has already been transcribed."
              : `All ${totalImages} images you selected have already been transcribed.`}
            <p className="mt-4 text-sm">
              <strong>Tip:</strong> An image is considered transcribed if its
              transcription field contains text, if its status is
              &apos;Transcribed&apos; or &apos;Finalised&apos;, or if it already
              has an AI transcription job in progress. To allow an image to be
              transcribed, set its status to &apos;Draft&apos; and remove the
              text from its transcript field.
            </p>
          </>,
        );
      } else {
        setAlreadyTranscribedModal(
          <>
            {`You have selected ${totalImages} image${totalImages === 1 ? "" : "s"}, of which ` +
              `${totalImages - imageToBeTranscribed} ${totalImages - imageToBeTranscribed === 1 ? "has" : "have"} ` +
              `already been transcribed. This action will transcribe ${imageToBeTranscribed} ` +
              `image${imageToBeTranscribed === 1 ? "" : "s"}. Would you like to proceed?`}
            <p className="mt-4 text-sm">
              <strong>Tip:</strong> An image is considered transcribed if its
              transcription field contains text, if its status is
              &apos;Transcribed&apos; or &apos;Finalised&apos;, or if it already
              has an AI transcription job in progress. To allow an image to be
              transcribed, set its status to &apos;Draft&apos; and remove the
              text from its transcript field.
            </p>
          </>,
        );
      }
      return;
    }

    handleTranscribeSelectedDocument();
  }, [
    handleTranscribeSelectedDocument,
    lifetime_credits,
    monthly_credits,
    setCreditsWarningModal,
    tableRef,
    getToken,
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
        {`${documentSummaries.length} item${documentSummaries.length == 0 || documentSummaries.length > 1 ? "s" : ""} in this view`}
      </p>
      <div className={classNames("flex gap-4")}>
        <Button
          disabled={!Object.keys(selectedDocuments).length}
          onClick={handleTranscription}
          variant={"outline"}
          className={classNames("flex items-center gap-1.5 px-5 text-sm")}
        >
          <Image
            src={MutedTranscript}
            alt={"muted-transcript-icon"}
            unoptimized={true}
          />
          Transcribe
        </Button>
        <Button
          onClick={handleExportSelectedDocument}
          disabled={!Object.keys(selectedDocuments).length}
          variant={"outline"}
          className={classNames("flex items-center gap-1.5 px-5 text-sm")}
        >
          <Image
            src={MutedExport}
            alt={"muted-transcript-icon"}
            unoptimized={true}
          />
          Export
        </Button>
        <ConfirmationModal
          showIcon={true}
          heading={"Some of your images are already transcribed"}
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
        <ConfirmationModal
          showIcon={true}
          heading={"All of your images are already transcribed"}
          description={showNoImagesToTranscribeModal!}
          primaryButton={{
            label: "OK",
            buttonVariant: "default",
            onClick: () => setNoImagesToTranscribeModal(null),
          }}
          isOpen={!!showNoImagesToTranscribeModal}
          handleClose={() => setNoImagesToTranscribeModal(null)}
        />
      </div>
    </div>
  );
};
