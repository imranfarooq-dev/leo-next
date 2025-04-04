import { useEffect, useState } from "react";
import { useUploadQueueStore } from "@/stores/useUploadQueueStore";
import { uploadQueueService } from "@/services/upload-queue-service";
import { Button } from "@/components/ui/Button";
import { Progress } from "@/components/ui/Progress";
import { MinusSquare, Maximize2, XCircle, RotateCw, Info } from "lucide-react";
import classNames from "classnames";
import { useRouter } from "next/router";
import { ROUTES } from "@/shared/routes";

export const UploadStatusPanel = () => {
  const [isMinimized, setIsMinimized] = useState(false);
  const { tasks, removeTask } = useUploadQueueStore();
  const router = useRouter();

  const hasTasks = tasks.length > 0;
  const hasActiveUploads = tasks.some(
    (task) => task.status === "pending" || task.status === "uploading",
  );

  useEffect(() => {
    if (hasTasks) {
      uploadQueueService.processQueue();
    }
  }, [hasTasks]);

  // Add beforeunload event handler
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasActiveUploads) {
        e.preventDefault();
        e.returnValue =
          "You have uploads in progress, which will be lost if you leave the page. Are you sure you want to leave?";
        return e.returnValue;
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasActiveUploads]);

  if (!hasTasks) return null;

  const handleImageClick = (documentId: string, imageId: string) => {
    router.push(`${ROUTES.document}/${documentId}?imageId=${imageId}`);
  };

  return (
    <div
      className={classNames(
        "fixed bottom-4 right-4 z-50 w-96 rounded-lg bg-white shadow-lg",
        "border border-gray-200 transition-all duration-200 ease-in-out",
        isMinimized ? "h-12" : "h-96",
      )}
    >
      {/* Header */}
      <div className="flex h-12 items-center justify-between border-b px-3">
        <h3 className="text-sm font-medium">
          Uploads {tasks.length > 0 && `(${tasks.length})`}
        </h3>
        <Button
          variant="text"
          className="p-1"
          onClick={() => setIsMinimized(!isMinimized)}
        >
          {isMinimized ? <Maximize2 size={16} /> : <MinusSquare size={16} />}
        </Button>
      </div>

      {/* Upload List */}
      {!isMinimized && (
        <div className="h-[calc(100%-48px)] overflow-y-auto p-4">
          {hasActiveUploads && (
            <div className="mb-4 flex items-center gap-2 rounded-md border border-gray-100 bg-gray-50 p-2 text-gray-600">
              <Info size={16} className="shrink-0 text-primary" />
              <p className="text-xs font-medium">
                To ensure all images upload successfully, make sure you keep Leo
                open in your browser
              </p>
            </div>
          )}
          <div className="flex flex-col gap-4">
            {tasks.map((task) => (
              <div key={task.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div
                    className="flex flex-1 cursor-pointer hover:text-primary"
                    onClick={() =>
                      handleImageClick(task.documentId, task.imageId)
                    }
                  >
                    <div className="flex w-full text-sm text-muted">
                      <div className="flex min-w-0 items-center">
                        <span className="truncate" title={task.documentName}>
                          {task.documentName}
                        </span>
                        <span className="mx-1 shrink-0">/</span>
                        <span className="truncate" title={task.file.name}>
                          {task.file.name}
                        </span>
                      </div>
                    </div>
                  </div>
                  {task.status === "error" && (
                    <div className="flex gap-1">
                      <Button
                        variant="text"
                        className="shrink-0 p-1"
                        onClick={() => uploadQueueService.retryUpload(task.id)}
                      >
                        <RotateCw size={16} className="text-primary" />
                      </Button>
                      <Button
                        variant="text"
                        className="shrink-0 p-1"
                        onClick={() => removeTask(task.id)}
                      >
                        <XCircle size={16} className="text-red-500" />
                      </Button>
                    </div>
                  )}
                </div>
                <div className="space-y-1">
                  <Progress value={task.progress} />
                  {task.status === "error" && (
                    <p className="text-xs text-red-500">{task.error}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
