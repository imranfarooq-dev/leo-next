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
import { DocumentAction } from "@/contexts/actions";
import { useDocumentContext } from "@/contexts/useDocumentContext";
import { fetchDocumentById } from "@/services/document-service";
import { toast } from "sonner";
import { Image as ImageType } from "@/types/dashboard/image";
type Props = {};

export const DocumentView: FunctionComponent<PropsWithChildren<Props>> = () => {
  const { getToken } = useAuth();
  const router = useRouter();
  const {
    state: { showDocumentMetadata },
    dispatch,
  } = useDocumentContext();
  const { documentId, imageId } = useMemo(() => router.query, [router.query]);

  const getDocumentById = useCallback(
    async (documentId: string, imageId: string, signal: AbortSignal) => {
      const token = await getToken();

      if (!token) return;

      const document = await fetchDocumentById(token, documentId, signal);

      if (!document) return;

      dispatch({
        type: DocumentAction.SetShowDocumentMetadata,
        payload: document,
      });

      if (document?.images && document?.images.length) {
        const image = imageId
          ? document.images.find((image) => image.id.toString() === imageId)
          : document.images[0];

        if (image) {
          dispatch({
            type: DocumentAction.SetSelectedImage,
            payload: image as ImageType,
          });
        }
      } else {
        toast.info("No images in this document");
      }
    },
    [dispatch, getToken],
  );

  useEffect(() => {
    if (!documentId || showDocumentMetadata?.id === (documentId as string))
      return;

    const abortController = new AbortController();
    getDocumentById(
      documentId as string,
      imageId as string,
      abortController.signal,
    );

    return () => {
      abortController.abort();
    };
  }, [documentId, getDocumentById, imageId, showDocumentMetadata]);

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
