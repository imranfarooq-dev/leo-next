import { FunctionComponent, PropsWithChildren, useMemo, useRef } from "react";
import classNames from "classnames";
import { ControlPanel } from "@/components/document/image-viewer/control-panel";
import { useDocumentStore } from "@/stores/useDocumentStore";
import { Viewer } from "openseadragon";
import dynamic from "next/dynamic";

/* Dynamically import the ViewerComponent and disable server-side rendering (SSR)
 Explanation: Since the OpenSeaDragon library relies on browser-specific objects like `document` and `window`,
 we need to ensure that this component is only rendered on the client-side.
 By setting `ssr: false`, we prevent this component from being rendered during server-side rendering,
 thus avoiding any "document is not defined" errors.*/

const OpenseaViewer = dynamic(
  () => import("@/components/document/image-viewer/opensea-viewer"),
  {
    ssr: false,
  },
);

type Props = {};

export const ImageViewer: FunctionComponent<PropsWithChildren<Props>> = () => {
  const { selectedImageId, currentDocument } = useDocumentStore();
  const viewerRef = useRef<Viewer | null>(null);

  const imageUrl: string = useMemo(() => {
    if (!currentDocument?.images || !selectedImageId) return "";
    const selectedImage = currentDocument.images.find(
      (image) => image.id === selectedImageId,
    );
    return selectedImage &&
      "image_url" in selectedImage &&
      selectedImage.image_url
      ? selectedImage.image_url
      : "";
  }, [selectedImageId, currentDocument]);

  return (
    <div className={classNames("flex flex-1 flex-col bg-muted-accent")}>
      <ControlPanel viewerRef={viewerRef} />
      <div className={classNames("flex flex-1")}>
        {imageUrl && (
          <OpenseaViewer viewerRef={viewerRef} tileSource={imageUrl} />
        )}
      </div>
    </div>
  );
};
