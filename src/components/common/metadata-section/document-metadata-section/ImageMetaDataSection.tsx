import { MetaField } from "@/components/common/metadata-section/document-metadata-section/MetaField";
import classNames from "classnames";
import { formatDateToCustomString } from "@/shared/utils";
import { useDocumentContext } from "@/contexts/useDocumentContext";
import {
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { getImageSizeString } from "@/shared/utils/imageHelper";
import { ImageSelector } from "@/components/common/metadata-section/document-metadata-section/ImageSelector";
import { Image as ImageType } from "@/types/dashboard/image";

type Props = {};

export const ImageMetaDataSection: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  const [imageSize, setImageSize] = useState<string>("");
  const [selectedImageId, setSelectedImage] = useState<string | null>(null);
  const {
    state: { showDocumentMetadata },
  } = useDocumentContext();

  const handleUpdateSelectedImage = useCallback((imageId: string) => {
    setSelectedImage(imageId);
  }, []);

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
        { title: "Size", value: imageSize || "Loading..." },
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
  }, [imageSize, selectedImageId, showDocumentMetadata]);

  useEffect(() => {
    const fetchImageSize = async () => {
      if (!showDocumentMetadata?.images) return;
      const selectedImage = showDocumentMetadata.images.find(
        (image) => image.id === selectedImageId,
      );
      if (!selectedImage) return;

      const size = await getImageSizeString(
        (selectedImage as ImageType).image_url,
      );
      setImageSize(size);
    };

    fetchImageSize();
  }, [showDocumentMetadata, selectedImageId]);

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
