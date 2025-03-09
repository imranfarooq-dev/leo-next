import { useEffect, useRef } from "react";
import { useAuth } from "@clerk/nextjs";
import { useDocumentStore } from "@/stores/useDocumentStore";
import { fetchJobStatuses } from "@/services/ai-service";
import { TranscriptionJobStatus } from "@/shared/constants";
import { Image } from "@/types/dashboard";
import { fetchTranscription } from "@/services/transcription-service";
import { TranscriptionJob } from "@/types/dashboard/transcription";

export const useTranscriptionPolling = (pollingInterval = 5000) => {
  const { getToken } = useAuth();
  const {
    documentSummaries,
    currentDocument,
    showDocumentMetadata,
    updateImage,
  } = useDocumentStore();
  const pollingTimeoutRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    const pollTranscriptionStatuses = async () => {
      try {
        const token = await getToken();
        if (!token) return;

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
        if (inProgressImageIds.length === 0) return;

        // Get unique image IDs (in case same image appears in multiple places)
        const uniqueImageIds = Array.from(new Set(inProgressImageIds));

        // Fetch latest statuses
        const transcriptionJobs = await fetchJobStatuses(token, {
          imageIds: uniqueImageIds,
        });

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
          console.log("No job updates available");
          pollingTimeoutRef.current = setTimeout(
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
            console.log("No job status yet for image:", imageId);
            continue;
          }

          const newStatus = job.status;
          console.log("Updating image", imageId, "to status", newStatus);

          if (newStatus && newStatus !== TranscriptionJobStatus.InProgress) {
            if (newStatus === TranscriptionJobStatus.Completed) {
              // Fetch the transcription text when status is completed
              const transcription = await fetchTranscription(token, imageId);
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
          pollingTimeoutRef.current = setTimeout(
            pollTranscriptionStatuses,
            pollingInterval,
          );
        }
      } catch (error) {
        console.error("Error polling transcription statuses:", error);
        // Retry on error
        pollingTimeoutRef.current = setTimeout(
          pollTranscriptionStatuses,
          pollingInterval,
        );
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

    // Cleanup function
    return () => {
      if (pollingTimeoutRef.current) {
        clearTimeout(pollingTimeoutRef.current);
      }
    };
  }, [
    getToken,
    currentDocument,
    documentSummaries,
    showDocumentMetadata,
    updateImage,
    pollingInterval,
  ]);
};
