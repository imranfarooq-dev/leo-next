import {
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  useEffect,
  useMemo,
  useState,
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
  const [isInitialLoading, setIsInitialLoading] = useState(false);
  const {
    currentDocument,
    setCurrentDocument,
    setSelectedImageId,
    selectedImageId,
  } = useDocumentStore();
  const { documentId, imageId } = useMemo(() => router.query, [router.query]);

  const getDocumentById = useCallback(
    async (documentId: string, signal: AbortSignal) => {
      try {
        if (!currentDocument) {
          setIsInitialLoading(true);
        }

        const token = await getToken();
        if (!token) {
          console.error("No auth token available");
          return;
        }

        let document: Document | undefined;

        if (currentDocument?.id !== documentId) {
          document = await fetchDocumentById(token, documentId, signal);
          if (!document) {
            console.error("Failed to fetch document");
            return;
          }
          setCurrentDocument(document);
        } else {
          document = currentDocument;
        }

        if (document?.images && document?.images.length) {
          const image = imageId
            ? document.images.find((image) => image.id.toString() === imageId)
            : document.images[0];

          if (image && image.id.toString() !== selectedImageId) {
            setSelectedImageId(image.id.toString());
          }
        } else {
          toast.info("No images in this document");
        }
      } catch (error) {
        console.error("Error fetching document:", error);
        toast.error("Failed to load document");
      } finally {
        setIsInitialLoading(false);
      }
    },
    [
      getToken,
      setSelectedImageId,
      setCurrentDocument,
      imageId,
      currentDocument,
      selectedImageId,
    ],
  );

  // Clear selected image and document metadata when component unmounts
  useEffect(() => {
    return () => {
      setSelectedImageId(null);
      setCurrentDocument(null);
    };
  }, [setSelectedImageId, setCurrentDocument]);

  useEffect(() => {
    if (!documentId) return;
    const abortController = new AbortController();

    getDocumentById(documentId as string, abortController.signal);

    return () => {
      abortController.abort();
    };
  }, [documentId, getDocumentById]);

  if (isInitialLoading) {
    return (
      <div className={classNames("flex flex-1 items-center justify-center")}>
        <div className="h-32 w-32 animate-spin rounded-full border-b-2 border-t-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    currentDocument && (
      <div className={classNames("flex flex-1 overflow-y-auto")}>
        <ResizableMetaDataSection position={"left"} />
        <ImageViewer />
        <Editors />
      </div>
    )
  );
};
