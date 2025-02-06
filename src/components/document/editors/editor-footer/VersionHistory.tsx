import {
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  useMemo,
  useState,
} from "react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import classNames from "classnames";
import Image from "next/image";
import History from "@/assets/icon/history.svg";
import CurrentVersion from "@/assets/icon/current-version.svg";
import OriginalVersion from "@/assets/icon/original-version.svg";
import { Button } from "@/components/ui/Button";
import Refresh from "@/assets/icon/refresh.svg";
import { ConfirmationModal } from "@/components/common/modal/confirmation-modal";
import { useDocumentContext } from "@/contexts/useDocumentContext";
import { updateTranscription } from "@/services/transcription-service";
import { useAuth } from "@clerk/nextjs";
import { Document, Image as ImageType } from "@/types/dashboard";
import { DocumentAction } from "@/contexts/actions";

type Props = {};

export const VersionHistory: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  const [isLoading, setLoading] = useState<boolean>(false);
  const [openConfirmRestoreModal, setConfirmRestoreModal] =
    useState<boolean>(false);
  const {
    state: { selectedImage, showDocumentMetadata },
    dispatch,
  } = useDocumentContext();

  const { getToken } = useAuth();

  const showRestore = useMemo(
    () =>
      !!(selectedImage as ImageType)?.transcription_id &&
      !!(selectedImage as ImageType)?.ai_transcription_text,
    [selectedImage],
  );

  const toggleConfirmationModal = useCallback(() => {
    setConfirmRestoreModal((prev) => !prev);
  }, []);

  const handleRestoreClick = useCallback(async () => {
    try {
      setLoading(true);
      const token = await getToken();

      if (!token || !selectedImage || !showDocumentMetadata) return;

      const updatedTranscription = await updateTranscription(token, {
        image_id: selectedImage.id,
        current_transcription_text: null,
      });

      if (!updatedTranscription) return;

      const updateImage: ImageType = {
        ...selectedImage,
        transcription_id: updatedTranscription.id,
        ai_transcription_text: updatedTranscription.ai_transcription_text,
      };

      const updatedImages: ImageType[] = showDocumentMetadata.images.map(
        (image) =>
          image.id === updateImage.id ? updateImage : (image as ImageType),
      );

      const updatedDocument: Document = {
        ...showDocumentMetadata,
        images: updatedImages,
      };

      dispatch({ type: DocumentAction.SetSelectedImage, payload: updateImage });

      dispatch({
        type: DocumentAction.SetShowDocumentMetadata,
        payload: updatedDocument,
      });
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      toggleConfirmationModal();
    }
  }, [
    dispatch,
    getToken,
    selectedImage,
    showDocumentMetadata,
    toggleConfirmationModal,
  ]);

  return (
    <div>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <div className={classNames("cursor-pointer rounded-lg border p-2")}>
            <Image src={History} alt={"history-icon"} unoptimized={true} />
          </div>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            sideOffset={5}
            align={"end"}
            className={classNames(
              "flex min-w-96 flex-col gap-3 rounded-lg border bg-white p-4 shadow-lg focus:outline-none",
            )}
          >
            <p className={classNames("text-bold font-normal")}>
              Version history
            </p>
            <div className={classNames("flex flex-col")}>
              {showRestore && (
                <div className={classNames("flex gap-3")}>
                  <Image
                    src={CurrentVersion}
                    alt={"current-version"}
                    unoptimized={true}
                  />
                  <p className={classNames("text-sm text-light-subtle")}>
                    Current version
                  </p>
                </div>
              )}
              <div className={classNames("flex gap-3")}>
                <Image
                  src={OriginalVersion}
                  alt={"original-version"}
                  width={32}
                  unoptimized={true}
                />
                <div className={classNames("flex gap-2")}>
                  <div className={classNames("flex flex-1 flex-col")}>
                    <p className={classNames("text-sm font-semibold")}>
                      Original AI transcription
                    </p>
                    <p className={classNames("text-sm font-normal text-muted")}>
                      {`Transcription status: ${selectedImage?.transcription_status}`}
                    </p>
                  </div>
                  {showRestore && (
                    <Button
                      onClick={toggleConfirmationModal}
                      variant={"outline"}
                      className={classNames(
                        "flex flex-nowrap gap-1.5 !p-2.5 text-sm font-medium",
                      )}
                    >
                      <Image
                        src={Refresh}
                        alt={"refresh-icon"}
                        width={20}
                        height={20}
                        unoptimized={true}
                      />
                      Restore
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
      <ConfirmationModal
        heading={"Confirm restoration"}
        description={
          "This will restore the original AI transcription. Please be aware that you will lose all manual changes you've made to this transcription."
        }
        primaryButton={{
          label: "Confirm",
          buttonVariant: "default",
          disabled: isLoading,
          onClick: handleRestoreClick,
        }}
        secondaryButton={{ label: "Cancel", onClick: toggleConfirmationModal }}
        handleClose={toggleConfirmationModal}
        isOpen={openConfirmRestoreModal}
      />
    </div>
  );
};
