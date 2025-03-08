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
import { updateTranscription } from "@/services/transcription-service";
import { useAuth } from "@clerk/nextjs";
import { useDocumentStore } from "@/stores/useDocumentStore";
import { Image as ImageType } from "@/types/dashboard";

type Props = {};

export const VersionHistory: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  const [isLoading, setLoading] = useState<boolean>(false);
  const [openConfirmRestoreModal, setConfirmRestoreModal] =
    useState<boolean>(false);
  const { selectedImageId, currentDocument, updateImage } = useDocumentStore();

  const { getToken } = useAuth();

  const showRestore = useMemo(() => {
    if (!currentDocument?.images || !selectedImageId) return false;
    const selectedImage: ImageType | undefined = currentDocument.images.find(
      (image) => image.id === selectedImageId,
    );
    if (!selectedImage) return false;

    return (
      !!selectedImage?.transcription_id &&
      !!selectedImage?.ai_transcription_text
    );
  }, [selectedImageId, currentDocument]);

  const toggleConfirmationModal = useCallback(() => {
    setConfirmRestoreModal((prev) => !prev);
  }, []);

  const handleRestoreClick = useCallback(async () => {
    try {
      setLoading(true);
      const token = await getToken();

      if (!token || !selectedImageId || !currentDocument) return;
      const selectedImage: ImageType | undefined = currentDocument.images.find(
        (image) => image.id === selectedImageId,
      );
      if (!selectedImage) return;

      await updateTranscription(token, selectedImage.id, {
        current_transcription_text: null,
      });

      updateImage(selectedImage.id, {
        current_transcription_text: null,
      });
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      toggleConfirmationModal();
    }
  }, [
    getToken,
    selectedImageId,
    currentDocument,
    toggleConfirmationModal,
    updateImage,
  ]);

  const selectedImage = useMemo(() => {
    if (!currentDocument?.images || !selectedImageId) return null;
    return currentDocument.images.find((image) => image.id === selectedImageId);
  }, [selectedImageId, currentDocument]);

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
