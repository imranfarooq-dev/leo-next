import { handleAxiosError } from "@/shared/utils";
import { toast } from "sonner";
import axios, { HttpStatusCode } from "axios";
import { APIS } from "@/shared/routes";
import { Document } from "@/types/dashboard";

export const transcribeImage = async (
  session: string,
  data: { imageIds: Array<number> },
  signal?: AbortSignal,
): Promise<Document[]> => {
  try {
    toast.loading("Transcribing your image...");
    const response = await axios.post(
      APIS.transcription.transcribeImage,
      data,
      {
        headers: { session },
        signal,
      },
    );

    if (response.status !== HttpStatusCode.Created) {
      throw new Error(response.data?.message || "Failed to update document");
    }

    const responseData = response.data.transcription;
    toast.success(
      `${responseData.transcribedImageCount} / ${responseData.totalImages} images transcribed.`,
    );

    return responseData.documents;
  } catch (error) {
    handleAxiosError(error);
    throw error;
  } finally {
    toast.dismiss();
  }
};
