import classNames from "classnames";
import { formatDateToCustomString } from "@/shared/utils";
import { MetaField } from "@/components/common/metadata-section/document-metadata-section/MetaField";
import {
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  useEffect,
  useMemo,
  memo,
} from "react";
import { useRouter } from "next/router";
import { useDocumentStore } from "@/stores/useDocumentStore";
import { ImageSelector } from "./ImageSelector";

type Props = {
  isDocument?: boolean;
};

// Create memoized components to prevent re-renders
const MemoizedMetaField = memo(MetaField);
const MemoizedImageSelector = memo(ImageSelector);

// Create a separate component for the image fields to isolate re-renders
const ImageFields: FunctionComponent<{
  fields: { title: string; value: string | null | undefined }[];
  documentData: any;
  documentId: string | undefined;
}> = memo(({ fields, documentData, documentId }) => {
  // Force re-render when documentId changes
  useEffect(() => {
    // This empty effect ensures the component re-renders when documentId changes
  }, [documentId]);

  return (
    <>
      {fields.map((field, index) => (
        <MemoizedMetaField
          key={`${documentId}-${index}`}
          title={field.title}
          value={field.value}
          handleEditMode={() => {}}
          documentData={documentData}
        />
      ))}
    </>
  );
});

// Add display name to fix the react/display-name error
ImageFields.displayName = "ImageFields";

export const ImageMetaDataSection: FunctionComponent<
  PropsWithChildren<Props>
> = ({ isDocument = true }) => {
  const router = useRouter();
  const { imageId } = router.query;

  // Use selective state subscriptions to prevent unnecessary re-renders
  // Fix the conditional hook calls by always calling the hooks and using the result conditionally
  const currentDocument = useDocumentStore((state) => state.currentDocument);
  const showDocumentMetadata = useDocumentStore(
    (state) => state.showDocumentMetadata,
  );
  const documentData = isDocument ? currentDocument : showDocumentMetadata;

  const selectedImageId = useDocumentStore((state) => state.selectedImageId);
  const setSelectedImageId = useDocumentStore(
    (state) => state.setSelectedImageId,
  );

  // Get the document ID to use as a key for forcing re-renders
  const documentId = documentData?.id;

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

  // Memoize the image selector to prevent re-renders
  const memoizedImageSelector = useMemo(() => {
    return (
      <MemoizedImageSelector
        selectedImageId={selectedImageId}
        handleUpdateSelectedImage={handleUpdateSelectedImage}
        isDocument={isDocument}
      />
    );
  }, [selectedImageId, handleUpdateSelectedImage, isDocument]);

  // Memoize the image fields to prevent re-renders
  const memoizedImageFields = useMemo(() => {
    if (!selectedImageInfo?.fields) return null;
    return (
      <ImageFields
        fields={selectedImageInfo.fields}
        documentData={documentData}
        documentId={documentId}
      />
    );
  }, [selectedImageInfo, documentData, documentId]);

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
      {memoizedImageSelector}
      {memoizedImageFields}
    </div>
  );
};
