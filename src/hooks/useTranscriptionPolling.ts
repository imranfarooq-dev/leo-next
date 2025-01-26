import { useEffect, useRef } from "react";
import { getTranscriptionJob } from "@/services/transcription-service";
import { useAuth } from "@clerk/nextjs";
import { Image } from "@/types/dashboard";
import { TranscriptionJobStatus } from "@/shared/constants";

const POLLING_INTERVAL = 2000; // 2 seconds

export const useTranscriptionPolling = (
  image: Image | undefined,
  onTranscriptionInProgress: () => void,
  onTranscriptionFailed: () => void,
  onTranscriptionComplete: (transcription: any) => void,
) => {
  const { getToken } = useAuth();
  const pollingRef = useRef<NodeJS.Timeout>();
  const isMounted = useRef(true); // Add mounted ref

  useEffect(() => {
    isMounted.current = true; // Set mounted to true when component mounts

    const startPolling = async () => {
      if (
        !image ||
        image.latest_transcription_job_status !==
          TranscriptionJobStatus.InProgress
      ) {
        return;
      }

      const token = await getToken();
      if (!token) return;

      const pollStatus = async () => {
        try {
          // Only proceed if component is still mounted
          if (!isMounted.current) return;

          const transcriptionJob = await getTranscriptionJob(token, image.id);

          if (transcriptionJob && isMounted.current) {
            if (transcriptionJob.status === TranscriptionJobStatus.InProgress) {
              onTranscriptionInProgress();
            } else if (
              transcriptionJob.status === TranscriptionJobStatus.Failed
            ) {
              onTranscriptionFailed();
              clearInterval(pollingRef.current);
            } else if (
              transcriptionJob.status === TranscriptionJobStatus.Completed
            ) {
              onTranscriptionComplete(transcriptionJob);
              clearInterval(pollingRef.current);
            }
          }
        } catch (error) {
          console.error("Polling error:", error);
          if (pollingRef.current) {
            clearInterval(pollingRef.current);
          }
        }
      };

      // Clear any existing interval before starting a new one
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
      }

      pollingRef.current = setInterval(pollStatus, POLLING_INTERVAL);
      // Run initial poll immediately
      await pollStatus();
    };

    startPolling();

    // Cleanup function
    return () => {
      isMounted.current = false; // Set mounted to false when component unmounts
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
        pollingRef.current = undefined;
      }
    };
  }, [
    image,
    getToken,
    onTranscriptionComplete,
    onTranscriptionFailed,
    onTranscriptionInProgress,
  ]);
};
