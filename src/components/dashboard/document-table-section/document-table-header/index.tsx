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
  useCallback,
  useState,
} from "react";
import {
  DocumentSummary,
  Document,
  Image as ImageType,
} from "@/types/dashboard";
import { transcribeImage } from "@/services/ai-service";
import { handleDocumentExport } from "@/services/gotenberg-service";
import { Table } from "@tanstack/react-table";
import { downloadZipFromResponse } from "@/shared/utils";
import { TRANSCRIBE_COST } from "@/shared/constants";
import { useSubscriptionStore } from "@/stores/useSubscriptionStore";
import { ConfirmationModal } from "@/components/common/modal/confirmation-modal";
import { ImageSummary } from "@/types/dashboard/image";
import { useTableStore } from "@/stores/useTableStore";
import { useDocumentStore } from "@/stores/useDocumentStore";
import { fetchDocumentById } from "@/services/document-service";

type Props = {
  tableRef: MutableRefObject<Table<DocumentSummary> | null>;
};

export const DocumentTableHeader: FunctionComponent<
  PropsWithChildren<Props>
> = ({ tableRef }) => {
  const [showAlreadyTranscribedModal, setAlreadyTranscribedModal] = useState<
    string | null
  >(null);

  const { selectedDocuments } = useTableStore();
  const { documentSummaries } = useDocumentStore();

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

      const token = await getToken();
      if (!token) return;

      // Get selected rows and map them to documents
      const selectedRows: DocumentSummary[] = tableRef.current
        .getSelectedRowModel()
        .rows.map((row) => row.original);

      // For now, let's do this inefficient operation. We will replace DocumentSummaries with Document in the future.
      // Loop over documentSummaries and get the document from fetchDocumentById
      const documents = await Promise.all(
        selectedRows.map((documentSummary) =>
          fetchDocumentById(token, documentSummary.id),
        ),
      );

      // Get all image IDs.
      const imageIds = documents
        .filter(
          (document): document is NonNullable<typeof document> =>
            document !== undefined,
        )
        .flatMap((document) => document.images.map((image) => image.id));

      // TODO: Add option to not re-transcribe images that have already been transcribed.
      const transcribedImageIds: string[] = await transcribeImage(token, {
        imageIds,
      });

      // TODO: What to do when we have transcribed images? Probably should update the transcription statuses.
    } catch (error) {
      console.error(error);
    } finally {
      const token = await getToken();
      if (!token) return;
      fetchSubscriptionData(token);
    }
  }, [documentSummaries, fetchSubscriptionData, getToken, tableRef]);

  const handleTranscription = useCallback(async () => {
    if (!tableRef.current) return;

    // Get selected rows and map them to documents
    const selectedRows: DocumentSummary[] = tableRef.current
      .getSelectedRowModel()
      .rows.map((row) => row.original);

    const token = await getToken();
    if (!token) return;

    const documents: Document[] = (
      await Promise.all(
        selectedRows.map((documentSummary) =>
          fetchDocumentById(token, documentSummary.id),
        ),
      )
    ).filter(
      (document): document is NonNullable<typeof document> =>
        document !== undefined,
    );

    // Filter non-transcribed images
    const nonTranscribedImages: ImageSummary[] = documents.flatMap((document) =>
      document.images.filter(
        (image) =>
          !(
            (image as ImageType)?.transcription_id ??
            (image as ImageType)?.ai_transcription_text
          ),
      ),
    );

    // Make Sure user have enough credits and storage limit
    const totalImages = documents.flatMap((document) =>
      document.images.map((image) => image),
    ).length;
    const imageToBeTranscribed = nonTranscribedImages.length;
    const cost = imageToBeTranscribed * TRANSCRIBE_COST;
    const currentCredits = monthly_credits + lifetime_credits;

    if (currentCredits < cost) {
      setCreditsWarningModal(true);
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
    lifetime_credits,
    monthly_credits,
    setCreditsWarningModal,
    tableRef,
  ]);

  const handleExportSelectedDocument = useCallback(async () => {
    try {
      if (!tableRef.current) return;

      const token = await getToken();
      if (!token) return;

      // Get selected rows and map them to documents
      const selectedRows: DocumentSummary[] = tableRef.current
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
