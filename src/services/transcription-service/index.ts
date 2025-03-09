import axios, { AxiosResponse, HttpStatusCode } from "axios";
import { APIS } from "@/shared/routes";
import { handleAxiosError } from "@/shared/utils";
import { toast } from "sonner";
import { Transcription } from "@/types/dashboard";
import { TranscriptionStatus } from "@/shared/constants";

export const fetchTranscription = async (
  session: string,
  imageId: string,
  signal?: AbortSignal,
): Promise<Transcription | undefined> => {
  try {
    const response: AxiosResponse = await axios.get(
      APIS.transcription.fetchTranscription(imageId),
      {
        headers: { session },
        signal,
      },
    );

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(
        response.data?.message || "Failed to fetch transcription",
      );
    }

    const responseData = response.data;
    return responseData.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

export const updateTranscription = async (
  session: string,
  imageId: string,
  data: {
    transcription_status?: TranscriptionStatus;
    ai_transcription_text?: string;
    current_transcription_text?: string | null;
  },
  signal?: AbortSignal,
): Promise<string | undefined> => {
  try {
    toast.loading("Updating transcription ...");

    const response: AxiosResponse = await axios.put(
      APIS.transcription.createOrUpdateTranscription(imageId),
      data,
      {
        headers: { session },
        signal,
      },
    );

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(
        response.data?.message || "Failed to update transcription",
      );
    }

    const responseData = response.data;
    toast.success("Updated transcription");

    return responseData.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  } finally {
    toast.dismiss();
  }
};
