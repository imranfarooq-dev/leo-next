import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import classNames from "classnames";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import BlackTick from "@/assets/icon/black-tick.svg";
import WhiteChevronDown from "@/assets/icon/white-chevron-down.svg";
import {
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  useEffect,
  useState,
} from "react";
import { useAuth } from "@clerk/nextjs";
import { TranscriptionStatus } from "@/shared/constants";
import { Editor } from "@tiptap/react";
import { Document, Transcription, Image as ImageType } from "@/types/dashboard";
import { updateTranscription } from "@/services/transcription-service";
import { DocumentAction } from "@/contexts/actions";
import { useDocumentContext } from "@/contexts/useDocumentContext";

type Props = {
  editor: Editor | null;
};

const dropdownItems = [
  { label: "Draft", value: TranscriptionStatus.Draft },
  { label: "Transcribed", value: TranscriptionStatus.Transcribed },
  { label: "Finalised", value: TranscriptionStatus.Finalised },
];

export const StatusDropdown: FunctionComponent<PropsWithChildren<Props>> = ({
  editor,
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [imageTranscriptionStatus, setImageTranscriptionStatus] =
    useState<TranscriptionStatus>(TranscriptionStatus.Draft);

  const { getToken } = useAuth();

  const {
    state: { selectedImage, showDocumentMetadata, documents },
    dispatch,
  } = useDocumentContext();

  const handleUpdateStatus = useCallback(
    async (status: TranscriptionStatus) => {
      if (!editor || !selectedImage || !showDocumentMetadata) return;

      const token = await getToken();

      if (!token) return;

      const transcription: Transcription | undefined =
        await updateTranscription(token, {
          image_id: selectedImage.id,
          transcription_status: status,
        });

      if (!transcription) return;

      const updatedImage: ImageType = {
        ...selectedImage,
        transcription_id: transcription.id,
        transcription_status: transcription.transcription_status,
      };

      const updatedDocument: Document = {
        ...showDocumentMetadata,
        images: showDocumentMetadata.images.map((image) =>
          image.id === updatedImage.id ? updatedImage : image,
        ),
      };

      const updatedDocuments: Document[] = documents.map((document) =>
        document.id === updatedDocument.id ? updatedDocument : document,
      );

      setImageTranscriptionStatus(status);

      dispatch({
        type: DocumentAction.UpdateDocumentMetadata,
        payload: {
          documents: updatedDocuments,
          selectedImage: updatedImage,
          showDocumentMetadata: updatedDocument,
        },
      });
    },
    [
      editor,
      selectedImage,
      showDocumentMetadata,
      getToken,
      documents,
      dispatch,
    ],
  );

  useEffect(() => {
    const status = (selectedImage as ImageType).transcription_status;
    if (!status) return;

    setImageTranscriptionStatus(status);
  }, [selectedImage]);

  return (
    <DropdownMenu.Root onOpenChange={setIsOpen}>
      <DropdownMenu.Trigger asChild>
        <div
          className={classNames(
            "flex h-7 cursor-pointer gap-1 rounded bg-orange px-3 py-1 text-sm font-normal capitalize text-white",
            {
              "bg-success":
                imageTranscriptionStatus === TranscriptionStatus.Transcribed,
            },
            {
              "bg-primary":
                imageTranscriptionStatus === TranscriptionStatus.Finalised,
            },
          )}
        >
          {imageTranscriptionStatus}
          <Image
            src={WhiteChevronDown}
            alt={"chevron-down"}
            className={classNames("transition-transform duration-200", {
              "rotate-180": isOpen,
            })}
            unoptimized={true}
          />
        </div>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          sideOffset={2}
          className={classNames(
            "flex flex-col gap-1 rounded-lg bg-white p-1 shadow-lg focus:outline-none",
          )}
          align={"end"}
        >
          {dropdownItems.map((item) => (
            <DropdownMenu.Item
              key={item.value}
              onSelect={() => handleUpdateStatus(item.value)}
              className={classNames(
                "flex cursor-pointer items-center justify-between gap-2 rounded-md px-3 py-1.5 hover:bg-light-foreground focus:outline-none",
                {
                  "bg-light-foreground":
                    item.value === imageTranscriptionStatus,
                },
              )}
            >
              <Button variant="text" className="flex items-center gap-2 !p-0">
                <p className="flex-1 text-sm font-medium">{item.label}</p>
              </Button>
              {item.value === imageTranscriptionStatus && (
                <Image
                  src={BlackTick}
                  alt="black-tick-icon"
                  unoptimized={true}
                />
              )}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
};
