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
  useMemo,
} from "react";
import { useAuth } from "@clerk/nextjs";
import { TranscriptionStatus } from "@/shared/constants";
import { Editor } from "@tiptap/react";
import { updateTranscription } from "@/services/transcription-service";
import { useDocumentStore } from "@/stores/useDocumentStore";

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

  const { selectedImageId, currentDocument, updateImage } = useDocumentStore();

  const selectedImage = useMemo(() => {
    if (!currentDocument?.images || !selectedImageId) return null;
    return currentDocument.images.find((image) => image.id === selectedImageId);
  }, [selectedImageId, currentDocument]);

  const handleUpdateStatus = useCallback(
    async (status: TranscriptionStatus) => {
      if (!editor || !selectedImage || !currentDocument) return;

      const token = await getToken();
      if (!token) return;

      await updateTranscription(token, selectedImage.id, {
        transcription_status: status,
      });

      setImageTranscriptionStatus(status);

      updateImage(selectedImage.id, { transcription_status: status });
    },
    [editor, selectedImage, currentDocument, getToken, updateImage],
  );

  useEffect(() => {
    const status = selectedImage?.transcription_status;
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
