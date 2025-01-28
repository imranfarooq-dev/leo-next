import axios, { AxiosResponse, HttpStatusCode } from "axios";
import { APIS } from "@/shared/routes";
import { handleAxiosError } from "@/shared/utils";
import { toast } from "sonner";
import { Transcription, Document, TranscriptionJob } from "@/types/dashboard";
import { TranscriptionStatus } from "@/shared/constants";

export const updateTranscription = async (
  session: string,
  data: {
    image_id: string;
    transcription_status?: TranscriptionStatus;
    ai_transcription_text?: string;
    current_transcription_text?: string | null;
  },
  signal?: AbortSignal,
): Promise<Transcription | undefined> => {
  try {
    toast.loading("Updating transcription ...");

    const response: AxiosResponse = await axios.put(
      APIS.transcription.createOrUpdateTranscription,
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

export const bulkUpdateDocumentTranscription = async (
  session: string,
  data: {
    documents: {
      document_id: string;
      transcriptions: Array<{
        image_id: string;
        ai_transcription_text: string;
        transcription_status: TranscriptionStatus;
      }>;
    }[];
  },
  signal?: AbortSignal,
): Promise<Document[] | undefined> => {
  try {
    toast.loading("Updating transcription ...");

    const response: AxiosResponse = await axios.put(
      APIS.transcription.bulkUpdateDocumentTranscription,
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

    return responseData.documents;
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const getTranscriptionJob = async (
  session: string,
  imageId: string,
  signal?: AbortSignal,
): Promise<TranscriptionJob | null> => {
  // TODO: Tidy this up.
  try {
    const response: AxiosResponse = await axios.get(
      `${APIS.transcription.status}/${imageId}`,
      {
        headers: { session },
        signal,
      },
    );

    if (response.status === HttpStatusCode.NotFound) {
      return null;
    }

    if (response.status !== HttpStatusCode.Ok) {
      return null;
      // throw new Error(
      //   response.data?.message || "Failed to get transcription status",
      // );
    }

    return response.data.data;
  } catch (error: unknown) {
    return null;
  }
};
