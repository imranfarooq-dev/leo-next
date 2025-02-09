import { handleAxiosError } from "@/shared/utils";
import { toast } from "sonner";
import axios, { HttpStatusCode } from "axios";
import { APIS } from "@/shared/routes";

export const transcribeImage = async (
  session: string,
  data: { imageIds: Array<string> },
  signal?: AbortSignal,
): Promise<string[]> => {
  try {
    toast.loading("Transcribing...");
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

    const responseData = response.data;
    const transcribedImageIds: string[] = responseData.transcribedImageIds;
    toast.success(
      `${transcribedImageIds.length} / ${responseData.totalImages} ${
        responseData.totalImages === 1 ? "image" : "images"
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
