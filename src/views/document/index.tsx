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
import { Image as ImageType } from "@/types/dashboard/image";
import { fetchImageById } from "@/services/image-service";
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
  const { documentId } = useMemo(() => router.query, [router.query]);

  // TODO: Check that we are only calling APIs once (I think we fetch images twice).

  const getDocumentById = useCallback(
    async (documentId: string, signal: AbortSignal) => {
      const token = await getToken();
      if (!token) return;

      const document = await fetchDocumentById(token, documentId, signal);
      if (!document) return;

      setShowDocumentMetadata(document);
    },
    [getToken, setSelectedImage, setShowDocumentMetadata],
  );

  const getImageById = useCallback(
    async (signal: AbortSignal) => {
      if (showDocumentMetadata?.images && showDocumentMetadata?.images.length) {
        const token = await getToken();
        if (!token) return;

        const finalImageId: string = selectedImage?.id
          ? selectedImage?.id
          : showDocumentMetadata?.images[0].id;
        const image: ImageType | undefined = await fetchImageById(
          token,
          finalImageId,
          signal,
        );

        if (image) {
          setSelectedImage(image);
        }
      } else {
        toast.info("No images in this item");
      }
    },
    [getToken, setSelectedImage, selectedImage?.id, showDocumentMetadata],
  );

  useEffect(() => {
    if (!documentId) return;
    const abortController = new AbortController();

    getDocumentById(documentId as string, abortController.signal);

    return () => {
      abortController.abort();
    };
  }, [documentId, getDocumentById]);

  useEffect(() => {
    if (!showDocumentMetadata) return;
    const abortController = new AbortController();
    getImageById(abortController.signal);

    return () => {
      abortController.abort();
    };
  }, [selectedImage?.id, getImageById, showDocumentMetadata]);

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
