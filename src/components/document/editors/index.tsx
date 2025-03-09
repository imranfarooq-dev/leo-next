import {
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import classNames from "classnames";
import Image from "next/image";
import VerticalMove from "@/assets/icon/vertical-move.svg";
import { useResizable } from "@/hooks/useResizable";
import { transcribe } from "@/services/ai-service";
import { useAuth } from "@clerk/nextjs";
import { TextEditor } from "@/components/document/editors/text-editor";
import { EditorFooter } from "@/components/document/editors/editor-footer";
import {
  EditorMode,
  LocalStorageKey,
  TRANSCRIBE_COST,
  TranscriptionJobStatus,
} from "@/shared/constants";
import { Transcription } from "@/types/dashboard/index";
import { ConfirmationModal } from "@/components/common/modal/confirmation-modal";
import { Alert } from "@/components/ui/alert";
import Tick from "@/assets/icon/black-tick.svg";
import { useSubscriptionStore } from "@/stores/useSubscriptionStore";
import { useDocumentStore } from "@/stores/useDocumentStore";
import { fetchTranscription } from "@/services/transcription-service";
import { useEditorStore } from "@/stores/useEditorStore";
import { Image as ImageType } from "@/types/dashboard";

type Props = {};

type ModalStates = {
  alreadyTranscribed: boolean;
  loseManualTranscribe: boolean;
  transcriptionFailed: boolean;
};

export const Editors: FunctionComponent<PropsWithChildren<Props>> = () => {
  const [transcriptionFailed, setTranscriptionFailed] =
    useState<boolean>(false);
  const [isLoading, setLoading] = useState<boolean>(false);
  const [modalStates, setModalStates] = useState<ModalStates>({
    alreadyTranscribed: false,
    loseManualTranscribe: false,
    transcriptionFailed: false,
  });

  const {
    selectedImageId,
    currentDocument,
    updateImage,
    setImagesTranscribing,
  } = useDocumentStore();

  const { editorMode } = useEditorStore();
  const {
    lifetime_credits,
    monthly_credits,
    fetchSubscriptionData,
    setCreditsWarningModal,
  } = useSubscriptionStore();
  const { resizableRef, dimensions, handleMouseDown } = useResizable({
    horizontalDragDirection: "right",
    size: {
      minWidth: 378,
      initialWidth: 400,
      maxWidth: "50%",
    },
    panelKey: LocalStorageKey.EditorPanel,
    defaultIsOpen: true,
  });
  const isTranscribe = useMemo(
    () => EditorMode.Transcript === editorMode,
    [editorMode],
  );

  const { getToken } = useAuth();

  const toggleTranscriptionFailed = () => {
    setTranscriptionFailed((prev) => !prev);
  };

  const toggleModal = useCallback((modalName: keyof ModalStates) => {
    setModalStates((prevStates) => ({
      ...prevStates,
      [modalName]: !prevStates[modalName],
    }));
  }, []);

  const selectedImageStatus = useMemo(() => {
    if (!currentDocument || !selectedImageId) return null;
    const selectedImage: ImageType | undefined = currentDocument.images.find(
      (img) => img.id === selectedImageId,
    );
    if (!selectedImage) return null;
    return selectedImage.transcription_job_status;
  }, [currentDocument?.images, selectedImageId]);

  // Update loading state when image changes or has IN_PROGRESS status
  useEffect(() => {
    setLoading(selectedImageStatus === TranscriptionJobStatus.InProgress);
  }, [selectedImageStatus]);

  const generateAITranscribe = useCallback(async () => {
    setModalStates((prevStates) => ({
      ...prevStates,
      loseManualTranscribe: false,
      alreadyTranscribed: false,
    }));
    try {
      const token = await getToken();

      if (!token || !selectedImageId || !currentDocument) {
        throw new Error("Missing required data");
      }

      // TODO(jaw): Set images transcribing in the right order
      const imageIdsTranscribing = await transcribe(token, {
        imageIds: [selectedImageId],
      });
      setImagesTranscribing(imageIdsTranscribing);

      // if (!transcribedImageIds) {
      //   throw new Error("Transcription failed");
      // }

      // const transcription: Transcription | undefined = await fetchTranscription(
      //   token,
      //   transcribedImageIds[0],
      // );

      // if (!transcription) {
      //   throw new Error("Transcription failed");
      // }

      // updateImage(selectedImageId, {
      //   transcription_job_status: transcription.job_status,
      //   ai_transcription_text: transcription.ai_transcription_text,
      //   current_transcription_text: transcription.current_transcription_text,
      // });
    } catch (error) {
      console.error("Failed to transcribe:", error);
      toggleTranscriptionFailed();
    } finally {
      const token = await getToken();
      if (!token) return;
      fetchSubscriptionData(token);
    }
  }, [
    fetchSubscriptionData,
    getToken,
    selectedImageId,
    currentDocument,
    updateImage,
  ]);

  const handleTranscribe = useCallback(async () => {
    if (!selectedImageId) return;
    const selectedImage: ImageType | undefined = currentDocument?.images.find(
      (img) => img.id === selectedImageId,
    );
    if (!selectedImage) return;

    const totalCredits = lifetime_credits + monthly_credits;

    if (totalCredits < TRANSCRIBE_COST) {
      setCreditsWarningModal(true);
      return;
    }

    if (
      selectedImage &&
      "ai_transcription_text" in selectedImage &&
      selectedImage.ai_transcription_text
    ) {
      toggleModal("alreadyTranscribed");
      return;
    }

    if (
      selectedImage &&
      "current_transcription_text" in selectedImage &&
      selectedImage.current_transcription_text
    ) {
      toggleModal("loseManualTranscribe");
      return;
    }

    await generateAITranscribe();
  }, [
    generateAITranscribe,
    lifetime_credits,
    monthly_credits,
    selectedImageId,
    currentDocument,
    toggleModal,
    setCreditsWarningModal,
  ]);

  return (
    <div
      ref={resizableRef}
      style={{ width: `${dimensions.width}px` }}
      className={classNames("flex h-[calc(100vh-95px)] border-l bg-white")}
    >
      <div
        className={classNames("w-5 cursor-col-resize")}
        onMouseDown={handleMouseDown}
      >
        <div className={classNames("flex h-full items-center justify-center")}>
          <Image
            src={VerticalMove}
            alt={"vertical-move-icon"}
            className={classNames("rotate-180")}
            unoptimized={true}
          />
        </div>
      </div>
      <div className={classNames("flex flex-1 flex-col py-5 pr-6")}>
        <TextEditor isLoading={isLoading} />
        {transcriptionFailed && (
          <Alert
            title={"The transcription failed"}
            subtitle={"you will not be charged a credit"}
            button={{
              label: "More details",
              onClick: () => toggleModal("transcriptionFailed"),
            }}
            handleClose={toggleTranscriptionFailed}
          />
        )}

        {isTranscribe && (
          <EditorFooter
            handleTranscribe={handleTranscribe}
            isLoading={isLoading}
          />
        )}
      </div>
      {modalStates.alreadyTranscribed && (
        <ConfirmationModal
          heading={"You have already transcribed this image"}
          description={
            "Are you sure you want to transcribe it again? All edits will be lost."
          }
          primaryButton={{
            label: "Yes, transcribe",
            buttonVariant: "default",
            onClick: generateAITranscribe,
          }}
          secondaryButton={{
            label: "Cancel",
            onClick: () => toggleModal("alreadyTranscribed"),
          }}
          isOpen={modalStates.alreadyTranscribed}
          handleClose={() => toggleModal("alreadyTranscribed")}
        />
      )}
      {modalStates.loseManualTranscribe && (
        <ConfirmationModal
          heading={"Your manual transcription will be overwritten"}
          description={"Are you sure you want to apply AI transcription?"}
          primaryButton={{
            label: "Yes, transcribe",
            buttonVariant: "default",
            onClick: generateAITranscribe,
          }}
          secondaryButton={{
            label: "Cancel",
            onClick: () => toggleModal("loseManualTranscribe"),
          }}
          isOpen={modalStates.loseManualTranscribe}
          handleClose={() => toggleModal("loseManualTranscribe")}
        />
      )}
      {modalStates.transcriptionFailed && (
        <ConfirmationModal
          heading={"Transcription failed"}
          description={"You haven't been charged a credit"}
          primaryButton={{
            label: "Got it",
            buttonVariant: "default",
            onClick: () => {
              toggleTranscriptionFailed();
              toggleModal("transcriptionFailed");
            },
          }}
          secondaryButton={{
            label: "Cancel",
            onClick: () => toggleModal("transcriptionFailed"),
          }}
          isOpen={modalStates.transcriptionFailed}
          handleClose={() => toggleModal("transcriptionFailed")}
        >
          <div className={classNames("mt-4 flex flex-col gap-3")}>
            <p className={classNames("text-left text-base font-semibold")}>
              Tips for reducing the chance of transcription failure:
            </p>
            <div className={classNames("flex flex-col gap-2 font-normal")}>
              <div className={classNames("flex gap-3 font-normal")}>
                <Image src={Tick} alt={"black-tick"} unoptimized={true} />
                <p>Make sure the image is clear and legible</p>
              </div>
              <div className={classNames("text-normal flex gap-3")}>
                <Image src={Tick} alt={"black-tick"} unoptimized={true} />
                <p>Try cropping out any background around the page</p>
              </div>
              <div className={classNames("text-normal flex gap-3")}>
                <Image src={Tick} alt={"black-tick"} unoptimized={true} />
                <p>Try cropping the image into smaller chunks of text</p>
              </div>
            </div>
          </div>
        </ConfirmationModal>
      )}
    </div>
  );
};
