import classNames from "classnames";
import Image, { StaticImageData } from "next/image";
import Move from "@/assets/icon/move.svg";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import More from "@/assets/icon/more.svg";
import { QuestionMarkCircleIcon } from "@heroicons/react/24/outline";
import React, {
  ChangeEvent,
  FunctionComponent,
  MouseEvent,
  PropsWithChildren,
  useCallback,
  useMemo,
  useRef,
  useState,
} from "react";
import { ROUTES } from "@/shared/routes";
import MutedTranscribe from "@/assets/icon/muted-transcribe.svg";
import MutedExport from "@/assets/icon/muted-export.svg";
import MutedNote from "@/assets/icon/muted-note.svg";
import Edit from "@/assets/icon/edit.svg";
import Trash from "@/assets/icon/trash.svg";
import MutedUploadImage from "@/assets/icon/muted-upload-image.svg";
import { useRouter } from "next/router";
import {
  TranscriptionJobStatus,
  TranscriptionStatus,
} from "@/shared/constants";
import { useSortable } from "@dnd-kit/sortable";
import { UniqueIdentifier } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { handleExportImage } from "@/services/gotenberg-service";
import { downloadZipFromResponse } from "@/shared/utils";
import { Button } from "@/components/ui/Button";
import MutedCross from "@/assets/icon/muted-cross.svg";
import { Input } from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";
import { updateImage as updateImageService } from "@/services/image-service";
import { Image as ImageType } from "@/types/dashboard";
import { Document } from "@/types/dashboard";
import { useDocumentStore } from "@/stores/useDocumentStore";
import { Loader } from "@/components/ui/loader";
import { useUploadQueueStore } from "@/stores/useUploadQueueStore";
import { transcribe } from "@/services/ai-service";
import { TRANSCRIBE_COST } from "@/shared/constants";
import { useSubscriptionStore } from "@/stores/useSubscriptionStore";
import { ToolTip } from "@/components/ui/tooltip";
import { SelectedImage, useExportStore } from "@/stores/useExportStore";

type MenuItem = {
  icon: StaticImageData;
  alt: string;
  label: string;
  onClick?: (
    event: MouseEvent<HTMLDivElement | HTMLButtonElement>,
    id: string,
  ) => void;
  disabled?: boolean;
};

type Props = {
  image: ImageType;
  draggingItemId: UniqueIdentifier | null;
  openConfirmationModal: (
    event: MouseEvent<HTMLButtonElement | HTMLDivElement>,
    id: string,
  ) => void;
  closeConfirmationModal: () => void;
  documentData: Document | null;
};

export const DocumentImageList: FunctionComponent<PropsWithChildren<Props>> = ({
  image,
  draggingItemId,
  openConfirmationModal,
  closeConfirmationModal,
  documentData,
}) => {
  const [openRenameModal, setRenameModal] = useState<string | null>(null);
  const [name, setName] = useState<string>("");
  const [isLoading, setLoading] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    selectedImageId,
    setSelectedImageId,
    updateImages,
    setImagesTranscribing,
    currentDocument,
  } = useDocumentStore();
  const { setExportModalOpen, setSelectedImages } = useExportStore();
  const { handleSaveClick } = useDocumentStore();

  const router = useRouter();
  const {
    lifetime_credits,
    monthly_credits,
    fetchSubscriptionData,
    setCreditsWarningModal,
  } = useSubscriptionStore();

  const isUploading = useUploadQueueStore((state) =>
    state.tasks.some(
      (task) => task.imageId === image.id && task.status !== "error",
    ),
  );

  const isDragging = useMemo(
    () => draggingItemId === image.id,
    [draggingItemId, image.id],
  );

  const showNotesIcon = useMemo(() => image.note_exists, [image.note_exists]);

  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: image.id });

  const generateAITranscribe = useCallback(async () => {
    try {
      if (!image.id || !documentData) {
        throw new Error("Missing required data");
      }

      const imageIdsTranscribing = await transcribe({
        imageIds: [image.id],
      });
      setImagesTranscribing(imageIdsTranscribing);
    } catch (error) {
      console.error("Failed to transcribe:", error);
    } finally {
      fetchSubscriptionData();
    }
  }, [fetchSubscriptionData, image.id, documentData, setImagesTranscribing]);

  const handleTranscribe = useCallback(
    async (
      event: MouseEvent<HTMLButtonElement | HTMLDivElement>,
      id: string,
    ) => {
      event.stopPropagation();

      const totalCredits = lifetime_credits + monthly_credits;

      if (totalCredits < TRANSCRIBE_COST) {
        setCreditsWarningModal(true);
        return;
      }

      if (image.ai_transcription_text) {
        // If already transcribed, just navigate to the document page
        setSelectedImageId(id);
        router.push(`${ROUTES.document}/${documentData?.id}?imageId=${id}`);
        return;
      }

      if (image.current_transcription_text) {
        // If has manual transcription, show confirmation modal
        // For now, just proceed with transcription
        await generateAITranscribe();
        return;
      }

      await generateAITranscribe();
    },
    [
      generateAITranscribe,
      lifetime_credits,
      monthly_credits,
      image,
      router,
      documentData?.id,
      setSelectedImageId,
      setCreditsWarningModal,
    ],
  );

  const redirectTranscription = useCallback(
    (event: MouseEvent<HTMLButtonElement | HTMLDivElement>, id: string) => {
      event.stopPropagation();
      setSelectedImageId(id);
      router.push(`${ROUTES.document}/${documentData?.id}?imageId=${id}`);
      closeConfirmationModal();
    },
    [closeConfirmationModal, router, documentData?.id, setSelectedImageId],
  );

  const handleSelectImage = useCallback(() => {
    if (handleSaveClick) {
      handleSaveClick();
    }
    setSelectedImageId(image.id.toString());
    router.push(`${ROUTES.document}/${documentData?.id}?imageId=${image.id}`);
  }, [image, router, documentData?.id, setSelectedImageId]);

  const handleExport = useCallback(
    async (
      event: MouseEvent<HTMLButtonElement | HTMLDivElement>,
      id: string,
    ) => {
      event.stopPropagation();
      if (!documentData) return;

      const image: ImageType | undefined = documentData.images.find(
        (image) => image.id === id,
      );

      if (!image) return;
      setSelectedImages([{ imgId: image.id }]);
      setExportModalOpen(true);
    },
    [documentData],
  );

  const handleOpenRenameModal = useCallback(
    (event: MouseEvent<HTMLButtonElement | HTMLDivElement>, id: string) => {
      event.stopPropagation();
      setRenameModal(id);
    },
    [],
  );

  const handleCloseRenameModal = useCallback(() => {
    setRenameModal(null);
  }, []);

  const handleInputChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setName(event.target.value);
    },
    [],
  );

  const handleUpdateImage = useCallback(async () => {
    try {
      setLoading(true);
      if (!openRenameModal || !documentData) return;

      await updateImageService(openRenameModal, {
        image_name: name,
      });

      updateImages([
        {
          imageId: image.id,
          properties: {
            image_name: name,
          },
        },
      ]);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      handleCloseRenameModal();
    }
  }, [
    handleCloseRenameModal,
    name,
    openRenameModal,
    documentData,
    updateImages,
  ]);

  const handleReplaceImage = useCallback(
    (event: MouseEvent<HTMLButtonElement | HTMLDivElement>) => {
      event.stopPropagation();
      if (fileInputRef.current) {
        fileInputRef.current.click();
      }
    },
    [],
  );

  const handleFileChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file || !documentData) return;

      const { addTasks } = useUploadQueueStore.getState();
      addTasks([
        {
          imageId: (image as ImageType).id,
          file,
          documentId: documentData.id,
          documentName: documentData.document_name,
          transcribe: false,
        },
      ]);

      // Clear the image URLs to show loading state
      updateImages([
        {
          imageId: (image as ImageType).id,
          properties: {
            thumbnail_url: null,
            image_url: null,
          },
        },
      ]);

      // Reset the input so the same file can be selected again
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    },
    [documentData, image, updateImages],
  );

  const isTranscribeDisabled = useMemo(() => {
    return !image?.image_url;
  }, [image?.image_url]);

  const isReplaceDisabled = useMemo(() => {
    return isUploading;
  }, [isUploading]);

  const menuItems: MenuItem[] = useMemo(
    () => [
      {
        icon: MutedTranscribe,
        alt: "muted-transcribe-icon",
        label: "Transcribe",
        onClick: handleTranscribe,
        disabled: isTranscribeDisabled,
      },
      {
        icon: MutedExport,
        alt: "muted-export-icon",
        label: "Export",
        onClick: handleExport,
      },
      {
        icon: MutedUploadImage,
        alt: "replace-icon",
        label: "Replace image",
        onClick: handleReplaceImage,
        disabled: isReplaceDisabled,
      },
      {
        icon: Edit,
        alt: "edit-icon",
        label: "Rename",
        onClick: handleOpenRenameModal,
      },
      {
        icon: Trash,
        alt: "trash-icon",
        label: "Delete",
        onClick: openConfirmationModal,
      },
    ],
    [
      handleExport,
      openConfirmationModal,
      handleTranscribe,
      handleOpenRenameModal,
      handleReplaceImage,
    ],
  );

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div onClick={handleSelectImage} style={style}>
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: "none" }}
        accept="image/jpeg,image/jpg,image/png,image/heic,image/heif"
        onChange={handleFileChange}
      />
      <div
        className={classNames(
          "group box-border flex flex-row items-center gap-2 rounded-lg border border-transparent bg-transparent px-3 py-2 transition",
          (isDragging || selectedImageId === image.id.toString()) &&
            "border border-primary !bg-light-foreground shadow-2xl shadow-light-foreground",
          draggingItemId === null &&
            "hover:cursor-pointer hover:border-primary hover:!bg-light-foreground hover:shadow-2xl hover:shadow-light-foreground",
        )}
      >
        <Image
          src={Move}
          alt={"move-icon"}
          className="cursor-move"
          ref={setNodeRef}
          {...attributes}
          {...listeners}
          unoptimized={true}
        />
        <div className="relative size-8 flex-shrink-0">
          {image.thumbnail_url ? (
            <Image
              src={image.thumbnail_url}
              alt={image.image_name ?? ""}
              fill
              className={classNames("rounded object-cover")}
              sizes="32px"
              unoptimized={true}
            />
          ) : (
            <>
              {isUploading ? (
                <div
                  className="flex h-full w-full items-center justify-center rounded bg-gray-100"
                  title="Image is being uploaded..."
                >
                  <Loader className="size-6" />
                </div>
              ) : (
                <div
                  className="flex h-full w-full items-center justify-center rounded bg-gray-100"
                  title="Image upload failed or is being processed in another tab"
                >
                  <QuestionMarkCircleIcon className="h-6 w-6 text-gray-400" />
                </div>
              )}
            </>
          )}
        </div>
        <ToolTip
          className="text-wrap break-words"
          label={image.image_name || " "}
        >
          <p // TODO(jaw): Fix me
            className={classNames(
              "w-2.5 flex-1 truncate text-sm font-normal",
              isDragging ? "text-primary" : "text-muted-secondary",
            )}
          >
            {image.image_name}
          </p>
        </ToolTip>
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button
              onClick={(event) => event.stopPropagation()}
              className={classNames(
                "invisible rounded-lg p-3 px-1 py-1 font-semibold hover:bg-light-tertiary focus:outline-none group-hover:visible",
              )}
            >
              <Image src={More} alt={"more-icon"} unoptimized={true} />
            </button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content
              className="z-50 w-52 rounded-lg bg-white p-1 shadow-lg focus:outline-none"
              sideOffset={2}
              align="end"
            >
              {menuItems.map((menu, index) => (
                <DropdownMenu.Item
                  key={index}
                  onClick={(event) =>
                    !menu.disabled && menu.onClick?.(event, image.id)
                  }
                  className={classNames(
                    "flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-muted-secondary last:text-error hover:bg-light-foreground focus:outline-none",
                    menu.disabled && "cursor-not-allowed opacity-50",
                  )}
                >
                  <Image
                    src={menu.icon}
                    alt={menu.alt}
                    width={20}
                    height={20}
                    unoptimized={true}
                  />
                  <p className={classNames("text-sm font-medium")}>
                    {menu.label}
                  </p>
                </DropdownMenu.Item>
              ))}
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
        {/*Transcription in progress spinner*/}
        {image.transcription_job_status ===
          TranscriptionJobStatus.InProgress && <Loader className="size-5" />}

        {/*Notes Icon*/}
        {showNotesIcon && (
          <Image
            src={MutedNote}
            alt={"muted-note-icon"}
            width={20}
            height={20}
            unoptimized={true}
          />
        )}
        {/*Transcription Status Icon*/}
        <div
          className={classNames(
            "rounded-full p-1",
            {
              "bg-success":
                image?.transcription_status === TranscriptionStatus.Transcribed,
            },
            {
              "bg-orange":
                !image?.transcription_status ||
                image?.transcription_status === TranscriptionStatus.Draft,
            },
            {
              "bg-primary":
                image?.transcription_status === TranscriptionStatus.Finalised,
            },
          )}
        />
        {openRenameModal && (
          <Modal isOpen={!!openRenameModal}>
            <div className={classNames("flex flex-col gap-6")}>
              <div className={classNames("flex items-center justify-between")}>
                <p className={classNames("text-2xl font-bold")}>Rename image</p>
                <Button
                  onClick={handleCloseRenameModal}
                  variant={"icon"}
                  className={classNames("hover:bg-light-foreground")}
                >
                  <Image
                    src={MutedCross}
                    alt={"muted-cross"}
                    height={20}
                    width={20}
                    unoptimized={true}
                  />
                </Button>
              </div>
              <Input
                placeholder={"Enter new image name"}
                inputStyle={classNames("px-3 py-2 font-normal")}
                onChange={handleInputChange}
              />
              <div className={classNames("flex justify-between")}>
                <Button variant={"outline"} onClick={handleCloseRenameModal}>
                  Cancel
                </Button>
                <Button
                  disabled={!name.length || isLoading}
                  variant={"default"}
                  className={classNames("px-5")}
                  onClick={handleUpdateImage}
                >
                  Save
                </Button>
              </div>
            </div>
          </Modal>
        )}
      </div>
    </div>
  );
};

export default DocumentImageList;
