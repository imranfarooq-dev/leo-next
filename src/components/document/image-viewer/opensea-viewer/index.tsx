import {
  FunctionComponent,
  MutableRefObject,
  PropsWithChildren,
  useEffect,
  useRef,
} from "react";
import OpenSeadragon, { Viewer } from "openseadragon";
import { MAX_IMAGE_ZOOM_LIMIT, MIN_IMAGE_ZOOM_LIMIT } from "@/shared/constants";

type Props = {
  tileSource: string;
  viewerRef: MutableRefObject<Viewer | null>;
};

const OpenseaViewer: FunctionComponent<PropsWithChildren<Props>> = ({
  tileSource,
  viewerRef,
}) => {
  const viewerElementRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!viewerElementRef.current) return;

    const viewer: Viewer = OpenSeadragon({
      element: viewerElementRef.current,
      tileSources: {
        type: "image",
        url: tileSource,
      },
      maxZoomLevel: MAX_IMAGE_ZOOM_LIMIT,
      minZoomLevel: MIN_IMAGE_ZOOM_LIMIT,
      showHomeControl: false,
      showZoomControl: false,
      showFullPageControl: false,
    });

    if (viewerRef) {
      viewerRef.current = viewer;
    }

    return () => {
      if (viewer) {
        viewer.destroy();
      }
    };
  }, [tileSource, viewerRef]);
  return (
    <div ref={viewerElementRef} style={{ width: "100%", height: "auto" }} />
  );
};

export default OpenseaViewer;
