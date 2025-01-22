import classNames from "classnames";
import Image, { StaticImageData } from "next/image";
import Move from "@/assets/icon/move.svg";
import { Image as ImageType, Document } from "@/types/dashboard";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import More from "@/assets/icon/more.svg";
import React, {
  ChangeEvent,
  FunctionComponent,
  MouseEvent,
  PropsWithChildren,
  useCallback,
  useMemo,
  useState,
} from "react";
import { ROUTES } from "@/shared/routes";
import MutedTranscribe from "@/assets/icon/muted-transcribe.svg";
import MutedExport from "@/assets/icon/muted-export.svg";
import MutedNote from "@/assets/icon/muted-note.svg";
import Edit from "@/assets/icon/edit.svg";
import Trash from "@/assets/icon/trash.svg";
import { useRouter } from "next/router";
import { useDocumentContext } from "@/contexts/useDocumentContext";
import { TranscriptionStatus } from "@/shared/constants";
import { DocumentAction } from "@/contexts/actions";
import { useSortable } from "@dnd-kit/sortable";
import { UniqueIdentifier } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { handleExportImage } from "@/services/gotenberg-service";
import { downloadZipFromResponse } from "@/shared/utils";
import { useAuth } from "@clerk/nextjs";
import { Button } from "@/components/ui/Button";
import MutedCross from "@/assets/icon/muted-cross.svg";
import { Input } from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";
import { updateImage } from "@/services/image-service";

type MenuItem = {
  icon: StaticImageData;
  alt: string;
  label: string;
  onClick?: (
    event: MouseEvent<HTMLDivElement | HTMLButtonElement>,
    id: string,
  ) => void;
};

type Props = {
  image: ImageType;
  isDocument: boolean;
  draggingItemId: UniqueIdentifier | null;
  openConfirmationModal: (
    event: MouseEvent<HTMLButtonElement | HTMLDivElement>,
    id: string,
  ) => void;
  closeConfirmationModal: () => void;
};

export const DocumentImageList: FunctionComponent<PropsWithChildren<Props>> = ({
  image,
  isDocument,
  draggingItemId,
  openConfirmationModal,
  closeConfirmationModal,
}) => {
  const [openRenameModal, setRenameModal] = useState<string | null>(null);
  const [name, setName] = useState<string>("");
  const [isLoading, setLoading] = useState<boolean>(false);
  const {
    state: { showDocumentMetadata, selectedImage, documents },
    dispatch,
  } = useDocumentContext();
  const router = useRouter();

  const { getToken } = useAuth();

  const isDragging = useMemo(
    () => draggingItemId === image.id,
    [draggingItemId, image.id],
  );

  const showNotesIcon = useMemo(
    () => !!image.notes?.notes_text?.length,
    [image.notes?.notes_text],
  );

  const showTranscriptionStatus = useMemo(() => {
    return (
      !!(image as ImageType)?.transcriptions?.current_transcription_text ||
      !!(image as ImageType)?.transcriptions?.ai_transcription_text
    );
  }, [image]);

  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: image.id });

  const redirectTranscription = useCallback(
    (event: MouseEvent<HTMLButtonElement | HTMLDivElement>, id: string) => {
      event.stopPropagation();
      dispatch({
        type: DocumentAction.SetSelectedImage,
        payload: image,
      });
      router.push(
        `${ROUTES.document}/${showDocumentMetadata?.id}?imageId=${id}`,
      );
      closeConfirmationModal();
    },
    [closeConfirmationModal, dispatch, image, router, showDocumentMetadata?.id],
  );

  const handleSelectImage = useCallback(() => {
    if (!isDocument) {
      router.push(`${ROUTES.document}/${showDocumentMetadata?.id}`);
    }

    dispatch({ type: DocumentAction.SetSelectedImage, payload: image });
  }, [dispatch, image, isDocument, router, showDocumentMetadata?.id]);

  const handleExport = useCallback(
    async (
      event: MouseEvent<HTMLButtonElement | HTMLDivElement>,
      id: string,
    ) => {
      event.stopPropagation();
      const token = await getToken();
      if (!showDocumentMetadata || !token) return;

      const image: ImageType | undefined = showDocumentMetadata.images.find(
        (image) => image.id === id,
      );

      if (!image) return;

      const response = await handleExportImage(token, image.id);
      const fileName = showDocumentMetadata.document_name;

      if (!response) return;

      const blob = new Blob([response.data], { type: "application/zip" });

      downloadZipFromResponse(blob, fileName);
    },
    [getToken, showDocumentMetadata],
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
      const token = await getToken();
      if (!token || !openRenameModal || !showDocumentMetadata) return;

      const image = await updateImage(token, {
        image_id: openRenameModal,
        image_name: name,
      });

      if (!image) return;

      const oldImage: ImageType = showDocumentMetadata.images.find(
        (image: ImageType) => image.id === openRenameModal,
      )!;

      const updatedImage: ImageType = {
        ...oldImage,
        image_name: image.image_name,
      };

      const updatedImages: ImageType[] = showDocumentMetadata.images.map(
        (image) => (image.id === openRenameModal ? updatedImage : image),
      );

      const updatedDocument: Document = {
        ...showDocumentMetadata,
        images: updatedImages,
      };

      const updatedDocuments = documents.map((document) =>
        document.id === updatedDocument.id ? updatedDocument : document,
      );

      dispatch({
        type: DocumentAction.SetShowDocumentMetadata,
        payload: updatedDocument,
      });
      dispatch({ type: DocumentAction.SetDocument, payload: updatedDocuments });
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      handleCloseRenameModal();
    }
  }, [
    dispatch,
    documents,
    getToken,
    handleCloseRenameModal,
    name,
    openRenameModal,
    showDocumentMetadata,
  ]);

  const menuItems: MenuItem[] = useMemo(
    () => [
      {
        icon: MutedTranscribe,
        alt: "muted-transcribe-icon",
        label: "Transcribe",
        onClick: redirectTranscription,
      },
      {
        icon: MutedExport,
        alt: "muted-export-icon",
        label: "Export",
        onClick: handleExport,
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
      redirectTranscription,
      handleOpenRenameModal,
    ],
  );

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div onClick={handleSelectImage} style={style}>
      <div
        className={classNames(
          "group box-border flex flex-row items-center gap-2 rounded-lg border border-transparent bg-transparent px-3 py-2 transition",
          (isDragging || selectedImage?.id === (image as ImageType).id) &&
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
        />
        <div className="relative size-8 flex-shrink-0">
          <Image
            src={(image as ImageType).image_url}
            alt={(image as ImageType).image_name}
            fill
            className={classNames("rounded object-cover")}
          />
        </div>
        <p
          className={classNames(
            "w-2.5 flex-1 truncate text-sm font-normal",
            isDragging ? "text-primary" : "text-muted-secondary",
          )}
        >
          {(image as ImageType).image_name}
        </p>
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button
              onClick={(event) => event.stopPropagation()}
              className={classNames(
                "invisible rounded-lg p-3 px-1 py-1 font-semibold hover:bg-light-tertiary focus:outline-none group-hover:visible",
              )}
            >
              <Image src={More} alt={"more-icon"} />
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
                    menu.onClick?.(event, (image as ImageType).id)
                  }
                  className="flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-muted-secondary last:text-error hover:bg-light-foreground focus:outline-none"
                >
                  <Image
                    src={menu.icon}
                    alt={menu.alt}
                    width={20}
                    height={20}
                  />
                  <p className={classNames("text-sm font-medium")}>
                    {menu.label}
                  </p>
                </DropdownMenu.Item>
              ))}
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
        {/*Notes Icon*/}
        {showNotesIcon && (
          <Image
            src={MutedNote}
            alt={"muted-note-icon"}
            width={20}
            height={20}
          />
        )}
        {/*Transcription Status Icon*/}
        {showTranscriptionStatus && (
          <div
            className={classNames(
              "rounded-full p-1",
              {
                "bg-success":
                  (image as ImageType)?.transcriptions?.transcription_status ===
                  TranscriptionStatus.Transcribed,
              },
              {
                "bg-orange":
                  (image as ImageType)?.transcriptions?.transcription_status ===
                  TranscriptionStatus.Draft,
              },
              {
                "bg-primary":
                  (image as ImageType)?.transcriptions?.transcription_status ===
                  TranscriptionStatus.Finalised,
              },
            )}
          />
        )}
        {openRenameModal && (
          <Modal isOpen={!!openRenameModal}>
            <div className={classNames("flex flex-col gap-6")}>
              <div className={classNames("flex items-center justify-between")}>
                <p className={classNames("text-2xl font-bold")}>Rename Image</p>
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
                  />
                </Button>
              </div>
              <Input
                placeholder={"Enter Image Name"}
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
