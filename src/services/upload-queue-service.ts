import { useUploadQueueStore } from "@/stores/useUploadQueueStore";
import { useDocumentStore } from "@/stores/useDocumentStore";
import axiosInstance from "@/configs/axios";
import { APIS } from "@/shared/routes";
import { AxiosError } from "axios";
import { Image } from "@/types/dashboard";
import { transcribe } from "@/services/ai-service";

class UploadQueueService {
  private isProcessing = false;
  private abortController: AbortController | null = null;

  async processQueue() {
    if (this.isProcessing) return;

    const store = useUploadQueueStore.getState();
    const documentStore = useDocumentStore.getState();

    if (!store.tasks.some((task) => task.status === "pending")) {
      this.isProcessing = false;
      return;
    }

    this.isProcessing = true;
    this.abortController = new AbortController();

    try {
      // Keep track of active uploads and their promises
      const activeUploads = new Map<string, Promise<void>>();

      const startNewUpload = async (task: (typeof store.tasks)[0]) => {
        store.updateTaskStatus(task.id, "uploading");

        const uploadPromise = (async () => {
          try {
            const formData = new FormData();
            formData.append("files", task.file);

            const response = await axiosInstance.post(
              APIS.image.uploadImageFile(task.imageId),
              formData,
              {
                headers: { "Content-Type": "multipart/form-data" },
                signal: this.abortController?.signal,
                onUploadProgress: (progressEvent) => {
                  if (progressEvent.total) {
                    // Cap progress at 99% until server confirms success
                    const uploadProgress =
                      (progressEvent.loaded / progressEvent.total) * 99;
                    // Round to nearest integer to avoid too many updates
                    const progress = Math.round(uploadProgress);
                    store.updateTaskProgress(task.id, progress);
                  }
                },
              },
            );

            if (response.status === 201) {
              const proplist: {
                imageId: string;
                properties: Partial<Image>;
              }[] = response.data.data.map((prop: any) => ({
                imageId: prop.id,
                properties: prop,
              }));
              // Set to 100% only after server confirms success
              store.updateTaskProgress(task.id, 100);
              documentStore.updateImages(proplist);
              store.updateTaskStatus(task.id, "completed");

              // If transcription was requested, send it for transcription
              if (task.transcribe) {
                try {
                  const imageIdsTranscribing = await transcribe({
                    imageIds: [task.imageId],
                  });
                  documentStore.setImagesTranscribing(imageIdsTranscribing);
                } catch (error) {
                  console.error("Failed to start transcription:", error);
                  // Don't fail the upload task if transcription fails
                }
              }

              store.removeTask(task.id);
            } else {
              store.updateTaskStatus(task.id, "error", "Upload failed");
            }
          } catch (error) {
            if (error instanceof Error) {
              if (error.name === "AbortError") {
                store.updateTaskStatus(task.id, "error", "Upload cancelled");
              } else {
                store.updateTaskStatus(task.id, "error", error.message);
              }
            } else if (error instanceof AxiosError) {
              store.updateTaskStatus(
                task.id,
                "error",
                error.response?.data?.message || "Upload failed",
              );
            } else {
              store.updateTaskStatus(task.id, "error", "Upload failed");
            }
          } finally {
            activeUploads.delete(task.id);
          }
        })();

        activeUploads.set(task.id, uploadPromise);
      };

      while (true) {
        // Get fresh state each time
        const currentStore = useUploadQueueStore.getState();
        const pendingTasks = currentStore.tasks.filter(
          (task) => task.status === "pending" && !activeUploads.has(task.id),
        );

        // Start new uploads until we reach maxConcurrent
        const tasksToStart = pendingTasks.slice(
          0,
          currentStore.maxConcurrent - activeUploads.size,
        );
        for (const task of tasksToStart) {
          await startNewUpload(task);
        }

        // If no active uploads and no pending tasks, we're done
        if (activeUploads.size === 0 && pendingTasks.length === 0) {
          break;
        }

        // Wait for at least one upload to complete before checking again
        if (activeUploads.size > 0) {
          await Promise.race(activeUploads.values());
        }
      }
    } finally {
      this.isProcessing = false;
      this.abortController = null;
    }
  }

  cancelUploads() {
    if (this.abortController) {
      this.abortController.abort();
    }

    const store = useUploadQueueStore.getState();
    store.tasks
      .filter((task) => task.status === "uploading")
      .forEach((task) => {
        store.updateTaskStatus(task.id, "error", "Upload cancelled");
      });
  }

  retryUpload(taskId: string) {
    const store = useUploadQueueStore.getState();
    const task = store.tasks.find((t) => t.id === taskId);
    if (task) {
      store.updateTaskStatus(task.id, "pending");
      store.updateTaskProgress(task.id, 0);
      this.processQueue();
    }
  }
}

export const uploadQueueService = new UploadQueueService();
