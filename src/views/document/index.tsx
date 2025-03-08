import {
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  useEffect,
  useMemo,
} from "react";
import classNames from "classnames";
import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/router";
import { ImageViewer } from "@/components/document/image-viewer";
import { ResizableMetaDataSection } from "@/components/document/resizable-metadata-section";
import { Editors } from "@/components/document/editors";
import { fetchDocumentById } from "@/services/document-service";
import { toast } from "sonner";
import { Document } from "@/types/dashboard";
import { useDocumentStore } from "@/stores/useDocumentStore";

type Props = {};

export const DocumentView: FunctionComponent<PropsWithChildren<Props>> = () => {
  const { getToken } = useAuth();
  const router = useRouter();
  const {
    showDocumentMetadata,
    setShowDocumentMetadata,
    setSelectedImage,
    selectedImage,
  } = useDocumentStore();
  const { documentId, imageId } = useMemo(() => router.query, [router.query]);

  const getDocumentById = useCallback(
    async (documentId: string, signal: AbortSignal) => {
      const token = await getToken();
      if (!token) return;

      let document: Document | undefined;
      if (showDocumentMetadata?.id !== documentId) {
        document = await fetchDocumentById(token, documentId, signal);
        if (!document) return;
        setShowDocumentMetadata(document);
      } else {
        document = showDocumentMetadata;
      }

      if (document?.images && document?.images.length) {
        const image = imageId
          ? document.images.find((image) => image.id.toString() === imageId)
          : document.images[0];

        if (image && image.id !== selectedImage?.id) {
          setSelectedImage(image);
        }
      } else {
        toast.info("No images in this document");
      }
    },
    [getToken, setSelectedImage, setShowDocumentMetadata, imageId],
  );

  // Clear selected image and document metadata when component unmounts or documentId changes
  useEffect(() => {
    return () => {
      setSelectedImage(null);
      setShowDocumentMetadata(null);
    };
  }, [documentId, setSelectedImage, setShowDocumentMetadata]);

  useEffect(() => {
    if (!documentId) return;
    const abortController = new AbortController();

    getDocumentById(documentId as string, abortController.signal);

    return () => {
      abortController.abort();
    };
  }, [documentId, getDocumentById]);

  return (
    showDocumentMetadata && (
      <div className={classNames("flex flex-1 overflow-y-auto")}>
        <ResizableMetaDataSection position={"left"} />
        <ImageViewer />
        <Editors />
      </div>
    )
  );
};
