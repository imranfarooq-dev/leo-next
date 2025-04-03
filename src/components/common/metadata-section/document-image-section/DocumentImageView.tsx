import { useUploadQueueStore } from "@/stores/useUploadQueueStore";
import Image from "next/image";
import classNames from "classnames";
import { Image as ImageType } from "@/types/dashboard";
import { QuestionMarkCircleIcon } from "@heroicons/react/24/outline";

const DocumentImageView = ({ image }: { image: ImageType }) => {
  const isUploading = useUploadQueueStore((state) => {
    const task = state.tasks.find((t) => t.imageId === image.id);
    return task
      ? task.status === "pending" || task.status === "uploading"
      : false;
  });

  return (
    <div className="relative h-full w-full">
      {image.image_url ? (
        <Image
          src={image.image_url}
          alt={image.image_name ?? ""}
          fill
          className={classNames("rounded object-cover")}
          sizes="100%"
          unoptimized={true}
          priority={true}
        />
      ) : (
        <>
          {isUploading ? (
            <div
              className="flex h-full w-full items-center justify-center rounded bg-gray-100"
              title="Image is being uploaded..."
            >
              <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-primary" />
            </div>
          ) : (
            <div
              className="flex h-full w-full items-center justify-center rounded bg-gray-100"
              title="Image upload failed or is being processed in another tab"
            >
              <QuestionMarkCircleIcon className="h-24 w-24 text-gray-400" />
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default DocumentImageView;
