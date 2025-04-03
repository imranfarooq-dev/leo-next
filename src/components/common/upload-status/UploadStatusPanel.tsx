import { useEffect, useState } from "react";
import { useUploadQueueStore } from "@/stores/useUploadQueueStore";
import { uploadQueueService } from "@/services/upload-queue-service";
import { Button } from "@/components/ui/Button";
import { Progress } from "@/components/ui/Progress";
import { X, MinusSquare, Maximize2, XCircle } from "lucide-react";
import classNames from "classnames";

export const UploadStatusPanel = () => {
  const [isMinimized, setIsMinimized] = useState(false);
  const { tasks, clearCompletedTasks } = useUploadQueueStore();

  const hasTasks = tasks.length > 0;
  const hasCompletedTasks = tasks.some(
    (task) => task.status === "completed" || task.status === "error",
  );

  useEffect(() => {
    if (hasTasks) {
      uploadQueueService.processQueue();
    }
  }, [hasTasks]);

  if (!hasTasks) return null;

  return (
    <div
      className={classNames(
        "fixed bottom-4 right-4 z-50 w-96 rounded-lg bg-white shadow-lg",
        "border border-gray-200 transition-all duration-200 ease-in-out",
        isMinimized ? "h-12" : "h-96",
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b p-3">
        <h3 className="text-sm font-medium">
          Uploads {tasks.length > 0 && `(${tasks.length})`}
        </h3>
        <div className="flex items-center gap-2">
          <Button
            variant="text"
            className="p-1"
            onClick={() => setIsMinimized(!isMinimized)}
          >
            {isMinimized ? <Maximize2 size={16} /> : <MinusSquare size={16} />}
          </Button>
          {hasCompletedTasks && (
            <Button
              variant="text"
              className="p-1"
              onClick={clearCompletedTasks}
            >
              <X size={16} />
            </Button>
          )}
        </div>
      </div>

      {/* Upload List */}
      {!isMinimized && (
        <div className="h-[calc(100%-48px)] overflow-y-auto p-4">
          <div className="flex flex-col gap-4">
            {tasks.map((task) => (
              <div key={task.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="truncate text-sm" title={task.file.name}>
                    {task.file.name}
                  </span>
                  {task.status === "error" && (
                    <Button
                      variant="text"
                      className="p-1"
                      onClick={() => uploadQueueService.cancelUploads()}
                    >
                      <XCircle size={16} className="text-red-500" />
                    </Button>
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
