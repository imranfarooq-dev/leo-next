import classNames from "classnames";
import { Checkbox } from "@/components/ui/Checkbox";
import { Button } from "@/components/ui/Button";
import Image from "next/image";
import MutedTranscript from "@/assets/icon/muted-transcribe.svg";
import MutedExport from "@/assets/icon/muted-export.svg";
import MutedInfo from "@/assets/icon/muted-info.svg";
import {
  FunctionComponent,
  MutableRefObject,
  PropsWithChildren,
  ReactNode,
  useCallback,
  useMemo,
  useState,
} from "react";
import { Document } from "@/types/dashboard";
import { transcribe, fetchTranscribableImages } from "@/services/ai-service";
import { handleDocumentExport } from "@/services/gotenberg-service";
import { Table } from "@tanstack/react-table";
import {
  downloadZipFromResponse,
  calculateUpdatedCredits,
} from "@/shared/utils";
import { TRANSCRIBE_COST } from "@/shared/constants";
import { useSubscriptionStore } from "@/stores/useSubscriptionStore";
import { ConfirmationModal } from "@/components/common/modal/confirmation-modal";
import { useTableStore } from "@/stores/useTableStore";
import { useDocumentStore } from "@/stores/useDocumentStore";
import { Popover } from "@/components/ui/Popover";
import { useExportStore } from "@/stores/useExportStore";
import ExportModal from "@/components/common/modal/export-model";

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
  const [creditsConfirmationContent, setCreditsConfirmationContent] =
    useState<ReactNode | null>(null);

  const { selectedDocuments } = useTableStore();
  const { documentSummaries, setImagesTranscribed, setImagesTranscribing } =
    useDocumentStore();

  const { setExportModalOpen, isExportModalOpen } = useExportStore();

  const {
    lifetime_credits,
    monthly_credits,
    fetchSubscriptionData,
    setCreditsWarningModal,
  } = useSubscriptionStore();

  const toggleAllPageRows = useCallback(() => {
    tableRef.current?.getToggleAllPageRowsSelectedHandler();
  }, [tableRef]);

  const handleTranscribeSelectedDocument = useCallback(async () => {
    try {
      if (!tableRef.current) return;

      // Close Already Transcribe modal if already open
      setAlreadyTranscribedModal(null);
      setNoImagesToTranscribeModal(null);
      setCreditsConfirmationContent(null);

      // Get selected rows and map them to documents
      const selectedRows: Document[] = tableRef.current
        .getSelectedRowModel()
        .rows.map((row) => row.original);

      const documentIds = selectedRows.map((doc) => doc.id);

      // TODO(jaw): Set images transcribing in the right order
      const imageIdsTranscribing = await transcribe({
        documentIds: documentIds,
      });
      setImagesTranscribing(imageIdsTranscribing);
    } catch (error) {
      console.error(error);
    } finally {
      fetchSubscriptionData();
    }
  }, [fetchSubscriptionData, tableRef]);

  const handleTranscription = useCallback(async () => {
    if (!tableRef.current) return;

    // Get selected rows and map them to documents
    const selectedRows: Document[] = tableRef.current
      .getSelectedRowModel()
      .rows.map((row) => row.original);

    const documentIds = selectedRows.map((doc) => doc.id);
    const transcribableImageIds = await fetchTranscribableImages({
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
              ? "You have selected 1 image, which has already been transcribed or is still uploading."
              : `All ${totalImages} images you selected have already been transcribed or are still uploading.`}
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
              `already been transcribed or ${totalImages - imageToBeTranscribed === 1 ? "is" : "are"} still uploading. This action will transcribe ${imageToBeTranscribed} ` +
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

    showCreditsConfirmationContent(imageToBeTranscribed, cost);
  }, [
    handleTranscribeSelectedDocument,
    lifetime_credits,
    monthly_credits,
    setCreditsWarningModal,
    tableRef,
  ]);

  const showCreditsConfirmationContent = useCallback(
    (imageToBeTranscribed: number, cost: number) => {
      const confirmationInfo = {
        cost,
        monthly_credits: calculateUpdatedCredits(
          cost,
          monthly_credits,
          lifetime_credits,
        ).monthly_credits,
        lifetime_credits: calculateUpdatedCredits(
          cost,
          monthly_credits,
          lifetime_credits,
        ).lifetime_credits,
      };

      setCreditsConfirmationContent(
        <div
          className={classNames(
            "flex flex-col gap-5 rounded-lg border border-light-tertiary",
          )}
        >
          <div
            className={classNames(
              "flex flex-col gap-2 bg-light-foreground p-4",
            )}
          >
            <div className={classNames("flex gap-3 text-sm font-bold")}>
              <p
                className={classNames(
                  "flex flex-1 items-center gap-1 text-left",
                )}
              >
                You are going to use{" "}
                <Popover icon={MutedInfo}>
                  <p className={classNames("text-xs font-normal text-muted")}>
                    Monthly credits are used before lifetime credits. Monthly
                    credits refresh each month. Lifetime credits roll over and
                    can be purchased separately.
                  </p>
                </Popover>
              </p>
              <p>{`${confirmationInfo.cost} credits`}</p>
            </div>
            <p
              className={classNames("text-left text-sm font-normal text-muted")}
            >
              {`${TRANSCRIBE_COST} credit x ${imageToBeTranscribed} images`}
            </p>
          </div>
          <div className={classNames("flex flex-col gap-2 p-4 pt-0")}>
            <div className={classNames("flex gap-3 text-sm font-bold")}>
              <p className={classNames("flex-1 text-left")}>
                Remaining credits after transcription
              </p>
            </div>
            <div className={classNames("flex flex-col gap-1")}>
              <p
                className={classNames(
                  "text-left text-sm font-normal text-muted",
                )}
              >
                {`${confirmationInfo.monthly_credits} monthly credits`}
              </p>
              <p
                className={classNames(
                  "text-left text-sm font-normal text-muted",
                )}
              >
                {`${confirmationInfo.lifetime_credits} lifetime credits`}
              </p>
            </div>
          </div>
        </div>,
      );
    },
    [monthly_credits, lifetime_credits],
  );

  const handleExportSelectedDocument = useCallback(async () => {
    try {
      if (!tableRef.current) return;

      setExportModalOpen(true);

      // Get selected rows and map them to documents
      const selectedRows: Document[] = tableRef.current
        .getSelectedRowModel()
        .rows.map((row) => row.original);

      const documentIds = selectedRows.map((document) => document.id);

      // Send request to the backend to generate multiple PDFs
      // const response = await handleDocumentExport(documentIds);

      // if (!response) return;

      // const blob = new Blob([response.data], { type: "application/zip" });

      // downloadZipFromResponse(blob);
    } catch (error) {
      console.error(error);
    }
  }, [tableRef]);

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
          heading={
            "Some of your images are already transcribed or not yet uploaded"
          }
          description={showAlreadyTranscribedModal!}
          primaryButton={{
            label: "OK",
            buttonVariant: "default",
            onClick: () => {
              setAlreadyTranscribedModal(null);
              if (!tableRef.current) return;
              const selectedRows: Document[] = tableRef.current
                .getSelectedRowModel()
                .rows.map((row) => row.original);
              const documentIds = selectedRows.map((doc) => doc.id);
              fetchTranscribableImages({ documentIds }).then(
                (transcribableImageIds) => {
                  const cost = transcribableImageIds.length * TRANSCRIBE_COST;
                  showCreditsConfirmationContent(
                    transcribableImageIds.length,
                    cost,
                  );
                },
              );
            },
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
          heading={
            "All of your images are already transcribed or not yet uploaded"
          }
          description={showNoImagesToTranscribeModal!}
          primaryButton={{
            label: "OK",
            buttonVariant: "default",
            onClick: () => setNoImagesToTranscribeModal(null),
          }}
          isOpen={!!showNoImagesToTranscribeModal}
          handleClose={() => setNoImagesToTranscribeModal(null)}
        />
        <ConfirmationModal
          showIcon={true}
          heading={"Confirm transcription"}
          description={creditsConfirmationContent!}
          primaryButton={{
            label: "Transcribe",
            buttonVariant: "default",
            onClick: handleTranscribeSelectedDocument,
          }}
          secondaryButton={{
            label: "Cancel",
            onClick: () => setCreditsConfirmationContent(null),
          }}
          isOpen={!!creditsConfirmationContent}
          handleClose={() => setCreditsConfirmationContent(null)}
        />

        {isExportModalOpen && <ExportModal />}
      </div>
    </div>
  );
};
