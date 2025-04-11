import { FunctionComponent, PropsWithChildren, useMemo, useState } from "react";
import classNames from "classnames";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import Image from "next/image";
import ChevronDown from "@/assets/icon/chevron-down.svg";
import { useDocumentStore } from "@/stores/useDocumentStore";

type Props = {
  selectedImageId: string | null;
  handleUpdateSelectedImage: (imageId: string) => void;
  isDocument?: boolean;
};

export const ImageSelector: FunctionComponent<PropsWithChildren<Props>> = ({
  selectedImageId,
  handleUpdateSelectedImage,
  isDocument = true,
}) => {
  const [openListDropdown, setOpenListDropdown] = useState<boolean>(false);
  const { showDocumentMetadata, currentDocument } = useDocumentStore();

  const documentData = isDocument ? currentDocument : showDocumentMetadata;

  const selectedImageInfo = useMemo(() => {
    return documentData?.images.find(
      (image) => image.id.toString() === selectedImageId,
    );
  }, [selectedImageId, documentData?.images]);

  return (
    <div className={classNames("flex flex-1 flex-row items-center gap-3 py-1")}>
      <p className={classNames("min-w-30 text-sm font-normal text-muted")}>
        Image
      </p>
      <div
        className={classNames(
          "flex flex-1 flex-col gap-2 rounded-lg border p-1",
        )}
      >
        <DropdownMenu.Root onOpenChange={setOpenListDropdown}>
          <DropdownMenu.Trigger asChild>
            <div
              className={classNames(
                "flex cursor-pointer items-center justify-between",
              )}
            >
              <p className={classNames("break-all  text-sm text-muted")}>
                {selectedImageInfo?.image_name ?? "Select image"}
              </p>
              <Image
                src={ChevronDown}
                alt={"chevron-down"}
                width={20}
                height={20}
                className={classNames("transition-transform duration-200", {
                  "rotate-180": openListDropdown,
                })}
                unoptimized={true}
              />
            </div>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content
              className="z-10 max-h-52 min-w-96 space-y-1 overflow-y-auto rounded-lg border bg-white p-1 shadow-2xl focus:outline-none"
              sideOffset={10}
            >
              {documentData?.images.map((image) => (
                <DropdownMenu.Item
                  key={image.id}
                  onSelect={() =>
                    handleUpdateSelectedImage(image.id.toString())
                  }
                  className={classNames(
                    "flex cursor-pointer items-center justify-between gap-2 rounded-md px-3 py-1.5 hover:bg-light-foreground focus:outline-none",
                    {
                      "bg-light-foreground":
                        image.id.toString() === selectedImageId,
                    },
                  )}
                >
                  {image.image_name}
                </DropdownMenu.Item>
              ))}
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
    </div>
  );
};
