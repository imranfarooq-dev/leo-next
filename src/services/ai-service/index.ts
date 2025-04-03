import { handleAxiosError } from "@/shared/utils";
import { HttpStatusCode } from "axios";
import { APIS } from "@/shared/routes";
import { TranscriptionJob } from "@/types/dashboard/transcription";
import axiosInstance from "@/configs/axios";

export const transcribe = async (
  data: { imageIds?: Array<string>; documentIds?: Array<string> },
  signal?: AbortSignal,
): Promise<string[]> => {
  try {
    const response = await axiosInstance.post(
      APIS.transcription.transcribe,
      data,
      {
        signal,
      },
    );

    if (response.status !== HttpStatusCode.Created) {
      throw new Error(response.data?.message || "Failed to update item");
    }

    const responseData = response.data;
    return responseData.allImageIds;
  } catch (error) {
    handleAxiosError(error);
    throw error;
  }
};

export const fetchTranscribableImages = async (
  data: { documentIds: string[] },
  signal?: AbortSignal,
): Promise<string[]> => {
  try {
    const response = await axiosInstance.post(
      APIS.transcription.fetchTranscribableImages,
      data,
      {
        signal,
      },
    );

    if (response.status !== HttpStatusCode.Created) {
      throw new Error(
        response.data?.message || "Failed to fetch transcribable images",
      );
    }

    const responseData = response.data;
    return responseData.transcribableImageIds;
  } catch (error) {
    handleAxiosError(error);
    throw error;
  }
};

export const fetchJobStatuses = async (
  data: { imageIds: string[] },
  signal?: AbortSignal,
): Promise<TranscriptionJob[]> => {
  try {
    const response = await axiosInstance.post(
      APIS.transcription.jobStatuses,
      data,
      {
        signal,
      },
    );

    if (response.status !== HttpStatusCode.Created) {
      throw new Error(response.data?.message || "Failed to fetch job statuses");
    }

    const responseData = response.data;
    return responseData.transcriptionJobs;
  } catch (error) {
    handleAxiosError(error);
    throw error;
  }
};
