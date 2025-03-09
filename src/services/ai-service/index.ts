import { handleAxiosError } from "@/shared/utils";
import { toast } from "sonner";
import axios, { HttpStatusCode } from "axios";
import { APIS } from "@/shared/routes";
import { TranscriptionJob } from "@/types/dashboard/transcription";

export const transcribe = async (
  session: string,
  data: { imageIds?: Array<string>; documentIds?: Array<string> },
  signal?: AbortSignal,
): Promise<string[]> => {
  try {
    toast.loading("Transcribing...");
    const response = await axios.post(APIS.transcription.transcribe, data, {
      headers: { session },
      signal,
    });

    if (response.status !== HttpStatusCode.Created) {
      throw new Error(response.data?.message || "Failed to update item");
    }

    const responseData = response.data;
    const transcribedImageIds: string[] = responseData.transcribedImageIds;
    const allImageIds = responseData.allImageIds;
    toast.success(
      `${transcribedImageIds.length} / ${allImageIds.length} ${
        allImageIds.length === 1 ? "image" : "images"
      } transcribed`,
    );

    return transcribedImageIds;
  } catch (error) {
    handleAxiosError(error);
    throw error;
  } finally {
    toast.dismiss();
  }
};

export const fetchTranscribableImages = async (
  session: string,
  data: { documentIds: string[] },
  signal?: AbortSignal,
): Promise<string[]> => {
  try {
    toast.loading("Fetching transcribable images...");
    const response = await axios.post(
      APIS.transcription.fetchTranscribableImages,
      data,
      {
        headers: { session },
        signal,
      },
    );

    if (response.status !== HttpStatusCode.Created) {
      throw new Error(
        response.data?.message || "Failed to fetch transcribable images",
      );
    }

    const responseData = response.data;
    toast.success(
      `${responseData.transcribableImageIds.length} transcribable images found`,
    );
    return responseData.transcribableImageIds;
  } catch (error) {
    handleAxiosError(error);
    throw error;
  } finally {
    toast.dismiss();
  }
};

export const fetchJobStatuses = async (
  session: string,
  data: { imageIds: string[] },
  signal?: AbortSignal,
): Promise<TranscriptionJob[]> => {
  try {
    console.log("fetchJobStatuses", data);
    const response = await axios.post(APIS.transcription.jobStatuses, data, {
      headers: { session },
      signal,
    });

    console.log("response", response);

    if (response.status !== HttpStatusCode.Created) {
      throw new Error(response.data?.message || "Failed to fetch job statuses");
    }

    const responseData = response.data;
    console.log("responseData", responseData.transcriptionJobs);
    return responseData.transcriptionJobs;
  } catch (error) {
    handleAxiosError(error);
    throw error;
  }
};
