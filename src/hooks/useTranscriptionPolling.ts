import { useEffect, useRef } from "react";
import { useDocumentStore } from "@/stores/useDocumentStore";
import { fetchJobStatuses } from "@/services/ai-service";
import { TranscriptionJobStatus } from "@/shared/constants";
import { Image } from "@/types/dashboard";
import { fetchTranscription } from "@/services/transcription-service";

// Create a singleton instance to track active polling
let activePollingCount = 0;
let globalPollingTimeout: NodeJS.Timeout | null = null;
let globalAbortController: AbortController | null = null;

export const useTranscriptionPolling = (pollingInterval = 5000) => {
  const {
    documentSummaries,
    currentDocument,
    showDocumentMetadata,
    updateImage,
  } = useDocumentStore();

  // Use a ref to track if this component is mounted
  const isMountedRef = useRef(true);

  // Create a local abort controller for this component instance
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    // Set up the component's mounted state
    isMountedRef.current = true;

    // Create a new abort controller for this component instance
    abortControllerRef.current = new AbortController();

    // Increment the active polling count
    activePollingCount++;

    // If this is the first active polling instance, start the global polling
    if (activePollingCount === 1) {
      // Create a new global abort controller
      globalAbortController = new AbortController();

      const pollTranscriptionStatuses = async () => {
        // Skip if component is unmounted
        if (!isMountedRef.current) return;

        try {
          // Collect all images that are in progress across all documents
          const inProgressImageIds: string[] = [];

          // Check current document
          currentDocument?.images.forEach((image) => {
            if (
              (image as Image).transcription_job_status ===
              TranscriptionJobStatus.InProgress
            ) {
              inProgressImageIds.push(image.id);
            }
          });

          // Check document summaries
          documentSummaries.forEach((doc) => {
            doc.images.forEach((image) => {
              if (
                (image as Image).transcription_job_status ===
                TranscriptionJobStatus.InProgress
              ) {
                inProgressImageIds.push(image.id);
              }
            });
          });

          // Check metadata document
          showDocumentMetadata?.images.forEach((image) => {
            if (
              (image as Image).transcription_job_status ===
              TranscriptionJobStatus.InProgress
            ) {
              inProgressImageIds.push(image.id);
            }
          });

          // If no images are in progress, don't make the API call
          if (inProgressImageIds.length === 0) {
            // Clear the global timeout
            if (globalPollingTimeout) {
              clearTimeout(globalPollingTimeout);
              globalPollingTimeout = null;
            }
            return;
          }

          // Get unique image IDs (in case same image appears in multiple places)
          const uniqueImageIds = Array.from(new Set(inProgressImageIds));

          // Fetch latest statuses with abort signal
          const transcriptionJobs = await fetchJobStatuses(
            { imageIds: uniqueImageIds },
            globalAbortController?.signal,
          );

          // Guard against undefined or empty response
          if (!transcriptionJobs || !Array.isArray(transcriptionJobs)) {
            console.error(
              "Invalid response from fetchJobStatuses:",
              transcriptionJobs,
            );
            return;
          }

          // If no jobs returned, that's a valid case - nothing to update
          if (transcriptionJobs.length === 0) {
            globalPollingTimeout = setTimeout(
              pollTranscriptionStatuses,
              pollingInterval,
            );
            return;
          }

          // Create a map of image IDs to their corresponding jobs
          const jobMap = new Map(
            transcriptionJobs
              .filter((job) => job && job.image_id) // Filter out invalid jobs
              .map((job) => [job.image_id!, job]),
          );

          // Update each image's status in the store
          for (const imageId of uniqueImageIds) {
            const job = jobMap.get(imageId);

            // Skip images with no job data - they may not have started processing yet
            if (!job || !job.status) {
              continue;
            }

            const newStatus = job.status;

            if (newStatus && newStatus !== TranscriptionJobStatus.InProgress) {
              if (newStatus === TranscriptionJobStatus.Completed) {
                // Fetch the transcription text when status is completed
                const transcription = await fetchTranscription(
                  imageId,
                  globalAbortController?.signal,
                );
                if (transcription) {
                  updateImage(imageId, {
                    transcription_job_status: newStatus,
                    ai_transcription_text: transcription.ai_transcription_text,
                    current_transcription_text:
                      transcription.current_transcription_text,
                    transcription_status: transcription.transcription_status,
                  });
                }
              } else {
                // For failed status, just update the status
                updateImage(imageId, { transcription_job_status: newStatus });
              }
            }
          }

          // Schedule next poll only if there are still images in progress
          if (
            transcriptionJobs.some(
              (job) => job?.status === TranscriptionJobStatus.InProgress,
            )
          ) {
            globalPollingTimeout = setTimeout(
              pollTranscriptionStatuses,
              pollingInterval,
            );
          } else {
            // Clear the global timeout if no more images are in progress
            if (globalPollingTimeout) {
              clearTimeout(globalPollingTimeout);
              globalPollingTimeout = null;
            }
          }
        } catch (error) {
          // Don't log AbortError as it's expected when navigating away
          if (
            error instanceof Error &&
            error.name !== "AbortError" &&
            error.name !== "CanceledError"
          ) {
            console.error("Error polling transcription statuses:", error);
          }

          // Retry on error, but only if the component is still mounted
          if (isMountedRef.current) {
            globalPollingTimeout = setTimeout(
              pollTranscriptionStatuses,
              pollingInterval,
            );
          }
        }
      };

      // Start polling if we have any documents
      if (
        currentDocument ||
        documentSummaries.length > 0 ||
        showDocumentMetadata
      ) {
        pollTranscriptionStatuses();
      }
    }

    // Cleanup function
    return () => {
      // Mark component as unmounted
      isMountedRef.current = false;

      // Abort any in-flight requests for this component
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      // Decrement the active polling count
      activePollingCount--;

      // If this was the last active polling instance, clean up global resources
      if (activePollingCount === 0) {
        // Clear the global timeout
        if (globalPollingTimeout) {
          clearTimeout(globalPollingTimeout);
          globalPollingTimeout = null;
        }

        // Abort any in-flight requests
        if (globalAbortController) {
          globalAbortController.abort();
          globalAbortController = null;
        }
      }
    };
  }, [
    currentDocument,
    documentSummaries,
    showDocumentMetadata,
    updateImage,
    pollingInterval,
  ]);
};
