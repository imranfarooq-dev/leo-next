import { MetaField } from "@/components/common/metadata-section/document-metadata-section/MetaField";
import classNames from "classnames";
import { formatDateToCustomString } from "@/shared/utils";
import {
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  useMemo,
} from "react";
import { ImageSelector } from "@/components/common/metadata-section/document-metadata-section/ImageSelector";
import { useDocumentStore } from "@/stores/useDocumentStore";

type Props = {};

export const ImageMetaDataSection: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  const { showDocumentMetadata, selectedImageId, setSelectedImageId } =
    useDocumentStore();

  const handleUpdateSelectedImage = useCallback(
    (imageId: string) => {
      setSelectedImageId(imageId);
    },
    [setSelectedImageId],
  );

  const selectedImageInfo = useMemo(() => {
    if (!showDocumentMetadata?.images || !selectedImageId) return;
    const selectedImage = showDocumentMetadata.images.find(
      (image) => image.id === selectedImageId,
    );

    if (!selectedImage) return;

    return {
      id: selectedImage.id,
      fields: [
        {
          title: "Date",
          value:
            showDocumentMetadata?.date &&
            new Date(showDocumentMetadata.date).toDateString(),
        },
        {
          title: "Date added",
          value: formatDateToCustomString(showDocumentMetadata.created_at),
        },
        {
          title: "Date modified",
          value: formatDateToCustomString(showDocumentMetadata.updated_at),
        },
      ],
    };
  }, [selectedImageId, showDocumentMetadata]);

  return (
    <div className={classNames("border-t py-3")}>
      <ImageSelector
        selectedImageId={selectedImageId}
        handleUpdateSelectedImage={handleUpdateSelectedImage}
      />
      {selectedImageInfo?.fields.map((field, index) => (
        <MetaField
          key={index}
          title={field.title}
          value={field.value}
          handleEditMode={() => {}}
        />
      ))}
    </div>
  );
};
