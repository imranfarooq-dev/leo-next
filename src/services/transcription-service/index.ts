import axios, { AxiosResponse, HttpStatusCode } from "axios";
import { APIS } from "@/shared/routes";
import { handleAxiosError } from "@/shared/utils";
import { toast } from "sonner";
import { Transcription, Document } from "@/types/dashboard";
import { TranscriptionStatus } from "@/shared/constants";

export const updateTranscription = async (
  session: string,
  data: {
    image_id: number;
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
    toast.success("Successfully updated transcription!");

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
      document_id: number;
      transcriptions: Array<{
        image_id: number;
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
    toast.success("Successfully updated transcription!");

    return responseData.documents;
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};
