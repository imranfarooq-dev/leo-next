import {
  FunctionComponent,
  PropsWithChildren,
  useEffect,
  useMemo,
  useRef,
} from "react";
import classNames from "classnames";
import { ControlPanel } from "@/components/document/image-viewer/control-panel";
import { useDocumentStore } from "@/stores/useDocumentStore";
import { Viewer } from "openseadragon";
import dynamic from "next/dynamic";
import { useUploadQueueStore } from "@/stores/useUploadQueueStore";
import { QuestionMarkCircleIcon } from "@heroicons/react/24/outline";
import { Image } from "@/types/dashboard";
import { uploadQueueService } from "@/services/upload-queue-service";
import { Loader } from "@/components/ui/loader";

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
  const tasks = useUploadQueueStore((state) => state.tasks);

  const selectedImage = useMemo<Image | null>(() => {
    if (!currentDocument?.images || !selectedImageId) {
      return null;
    }
    const image = currentDocument.images.find(
      (image) => image.id.toString() === selectedImageId,
    );
    // Don't check for image_url here since it might not exist during upload
    return image ? (image as Image) : null;
  }, [selectedImageId, currentDocument]);

  const isUploading = useMemo(() => {
    if (!selectedImage) {
      return false;
    }

    // First find the task using imageId field
    const task = tasks.find(
      (t) => t.imageId.toString() === selectedImage.id.toString(),
    );
    if (!task) {
      return false;
    }

    // Consider the task as uploading if it's either pending or actively uploading
    const isUploadingState =
      task.status === "pending" || task.status === "uploading";
    return isUploadingState;
  }, [selectedImage, tasks]);

  const imageUrl: string = useMemo(() => {
    if (!selectedImage) {
      return "";
    }
    // Don't show the URL while the image is uploading
    if (isUploading) {
      return "";
    }
    return selectedImage.image_url ?? "";
  }, [selectedImage, isUploading]);

  // Process any pending tasks in the queue
  useEffect(() => {
    if (tasks.length > 0) {
      uploadQueueService.processQueue();
    }
  }, [tasks]);

  return (
    <div className={classNames("flex flex-1 flex-col bg-muted-accent")}>
      <ControlPanel viewerRef={viewerRef} />
      <div className={classNames("flex flex-1")}>
        {isUploading ? (
          <div
            className="flex h-full w-full flex-col items-center justify-center gap-4 rounded bg-gray-100"
            title="Image is being uploaded..."
          >
            <Loader className="size-12" />
            <p className="text-sm text-gray-500">Image is being uploaded...</p>
          </div>
        ) : imageUrl ? (
          <OpenseaViewer viewerRef={viewerRef} tileSource={imageUrl} />
        ) : (
          <div
            className="flex h-full w-full flex-col items-center justify-center gap-4 rounded bg-gray-100"
            title={`Image upload failed or is being processed in another tab`}
          >
            <QuestionMarkCircleIcon className="h-24 w-24 text-gray-400" />
            <p className="text-sm text-gray-500">
              Image upload failed or is being processed in another tab
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
