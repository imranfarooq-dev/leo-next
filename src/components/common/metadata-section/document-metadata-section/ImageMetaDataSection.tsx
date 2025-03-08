import { MetaField } from "@/components/common/metadata-section/document-metadata-section/MetaField";
import classNames from "classnames";
import { formatDateToCustomString } from "@/shared/utils";
import {
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  useEffect,
  useMemo,
} from "react";
import { ImageSelector } from "@/components/common/metadata-section/document-metadata-section/ImageSelector";
import { useDocumentStore } from "@/stores/useDocumentStore";
import { useRouter } from "next/router";

type Props = {
  isDocument?: boolean;
};

export const ImageMetaDataSection: FunctionComponent<
  PropsWithChildren<Props>
> = ({ isDocument = true }) => {
  const router = useRouter();
  const { imageId } = router.query;
  const {
    showDocumentMetadata,
    currentDocument,
    selectedImageId,
    setSelectedImageId,
  } = useDocumentStore();

  const documentData = isDocument ? currentDocument : showDocumentMetadata;

  // Set the selected image when the document data is loaded
  useEffect(() => {
    if (documentData?.images && documentData.images.length > 0) {
      const targetImageId = imageId
        ? documentData.images
            .find((img) => img.id.toString() === imageId)
            ?.id.toString()
        : documentData.images[0].id.toString();

      if (targetImageId && targetImageId !== selectedImageId) {
        setSelectedImageId(targetImageId);
      }
    }
  }, [documentData, imageId, selectedImageId, setSelectedImageId]);

  const handleUpdateSelectedImage = useCallback(
    (imageId: string) => {
      setSelectedImageId(imageId);
    },
    [setSelectedImageId],
  );

  const selectedImageInfo = useMemo(() => {
    if (!documentData?.images || !selectedImageId) return;
    const selectedImage = documentData.images.find(
      (image) => image.id.toString() === selectedImageId,
    );

    if (!selectedImage) return;

    return {
      id: selectedImage.id,
      fields: [
        {
          title: "Date",
          value:
            documentData?.date && new Date(documentData.date).toDateString(),
        },
        {
          title: "Date added",
          value: formatDateToCustomString(documentData.created_at),
        },
        {
          title: "Date modified",
          value: formatDateToCustomString(documentData.updated_at),
        },
      ],
    };
  }, [selectedImageId, documentData]);

  if (!documentData) {
    return (
      <div className={classNames("border-t py-3")}>
        <div className="animate-pulse">
          <div className="mb-4 h-8 w-full rounded bg-gray-200"></div>
          <div className="space-y-3">
            <div className="h-4 w-3/4 rounded bg-gray-200"></div>
            <div className="h-4 w-1/2 rounded bg-gray-200"></div>
            <div className="h-4 w-2/3 rounded bg-gray-200"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={classNames("border-t py-3")}>
      <ImageSelector
        selectedImageId={selectedImageId}
        handleUpdateSelectedImage={handleUpdateSelectedImage}
        isDocument={isDocument}
      />
      {selectedImageInfo?.fields.map((field, index) => (
        <MetaField
          key={index}
          title={field.title}
          value={field.value}
          handleEditMode={() => {}}
          documentData={documentData}
        />
      ))}
    </div>
  );
};
