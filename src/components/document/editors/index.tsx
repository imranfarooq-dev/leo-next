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
import { transcribeImage } from "@/services/ai-service";
import { useAuth } from "@clerk/nextjs";
import { TextEditor } from "@/components/document/editors/text-editor";
import { EditorFooter } from "@/components/document/editors/editor-footer";
import {
  EditorMode,
  LocalStorageKey,
  TRANSCRIBE_COST,
  TranscriptionJobStatus,
  TranscriptionStatus,
} from "@/shared/constants";
import { useEditorContext } from "@/contexts/useEditorContext";
import { useDocumentContext } from "@/contexts/useDocumentContext";
import { imageUrlToFile } from "@/shared/utils/imageHelper";
import { updateTranscription } from "@/services/transcription-service";
import { Document, Image as ImageType } from "@/types/dashboard/index";
import { DocumentAction, SubscriptionAction } from "@/contexts/actions";
import { ConfirmationModal } from "@/components/common/modal/confirmation-modal";
import { Alert } from "@/components/ui/alert";
import Tick from "@/assets/icon/black-tick.svg";
import { useSubscriptionContext } from "@/contexts/useSubscriptionContext";
import { useTranscriptionPolling } from "@/hooks/useTranscriptionPolling";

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
    state: { selectedImage, showDocumentMetadata },
    dispatch,
  } = useDocumentContext();
  const {
    state: { editorMode },
  } = useEditorContext();
  const {
    state: { credits },
    dispatch: subscriptionDispatch,
    fetchSubscriptionStatusInfo,
  } = useSubscriptionContext();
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

  const handleTranscriptionInProgress = useCallback(() => {
    setLoading(true);
  }, []);

  const handleTranscriptionFailed = useCallback(() => {
    toggleTranscriptionFailed();
    setLoading(false);
  }, [toggleTranscriptionFailed]);

  const handleTranscriptionComplete = useCallback(
    (transcriptionJob: any) => {
      setLoading(false);
    },
    [toggleTranscriptionFailed],
  );

  // // Add transcription polling hook
  // useTranscriptionPolling(
  //   isTranscribe ? selectedImage || undefined : undefined,
  //   handleTranscriptionInProgress,
  //   handleTranscriptionFailed,
  //   handleTranscriptionComplete,
  // );

  // Update loading state when image changes or has IN_PROGRESS status
  useEffect(() => {
    if (
      selectedImage?.latest_transcription_job_status ===
      TranscriptionJobStatus.InProgress
    ) {
      setLoading(true);
    }
  }, [selectedImage]);

  const generateAITranscribe = useCallback(async () => {
    setModalStates((prevStates) => ({
      ...prevStates,
      loseManualTranscribe: false,
      alreadyTranscribed: false,
    }));
    try {
      setLoading(true);

      const token = await getToken();

      if (!token || !selectedImage || !showDocumentMetadata) {
        throw new Error("Missing required data");
      }

      const imageId = selectedImage?.id;

      const transcribedImageDocument: Document[] = await transcribeImage(
        token,
        { imageIds: [imageId] },
      );

      if (!transcribedImageDocument) {
        throw new Error("Transcription failed");
      }

      const transcribedImage: ImageType | undefined =
        transcribedImageDocument[0].images.find(
          (image) => image.id === imageId,
        );

      if (!transcribedImage) {
        throw new Error("Transcription failed");
      }

      console.log("transcribedImage", transcribedImage);
      console.log("transcribedImageDocument", transcribedImageDocument);

      // TODO: FIXME
      dispatch({
        type: DocumentAction.SetSelectedImage,
        payload: transcribedImage,
      });
      dispatch({
        type: DocumentAction.SetShowDocumentMetadata,
        payload: transcribedImageDocument[0],
      });
    } catch (error) {
      console.error("Failed to transcribe:", error);
      toggleTranscriptionFailed();
      setLoading(false); // Only set loading to false on error
    } finally {
      fetchSubscriptionStatusInfo();
      setLoading(false);
    }
  }, [
    dispatch,
    fetchSubscriptionStatusInfo,
    getToken,
    selectedImage,
    showDocumentMetadata,
  ]);

  const handleTranscribe = useCallback(async () => {
    if (!selectedImage) return;

    const totalCredits = credits.lifetime_credits + credits.monthly_credits;

    if (totalCredits < TRANSCRIBE_COST) {
      subscriptionDispatch({
        type: SubscriptionAction.SetCreditsWarningModal,
        payload: true,
      });
      return;
    }

    const { transcriptions } = selectedImage;

    if (transcriptions?.ai_transcription_text) {
      toggleModal("alreadyTranscribed");
      return;
    }

    if (transcriptions?.current_transcription_text) {
      toggleModal("loseManualTranscribe");
      return;
    }

    await generateAITranscribe();
  }, [
    credits.lifetime_credits,
    credits.monthly_credits,
    generateAITranscribe,
    selectedImage,
    subscriptionDispatch,
    toggleModal,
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
          description={"You haven’t been charged a credit"}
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
                <Image src={Tick} alt={"black-tick"} />
                <p>Make sure the image is clear and legible</p>
              </div>
              <div className={classNames("text-normal flex gap-3")}>
                <Image src={Tick} alt={"black-tick"} />
                <p>Try cropping out any background around the page</p>
              </div>
              <div className={classNames("text-normal flex gap-3")}>
                <Image src={Tick} alt={"black-tick"} />
                <p>Try cropping the image into smaller chunks of text</p>
              </div>
            </div>
          </div>
        </ConfirmationModal>
      )}
    </div>
  );
};
