import { AxiosResponse, HttpStatusCode } from "axios";
import { APIS } from "@/shared/routes";
import { handleAxiosError } from "@/shared/utils";
import { toast } from "sonner";
import { Note } from "@/types/dashboard/note";
import axiosInstance from "@/configs/axios";

export const updateNote = async (
  imageId: string,
  data: {
    notes_text?: string | null;
  },
  signal?: AbortSignal,
): Promise<Note | undefined> => {
  try {
    toast.loading("Updating note...");

    const response: AxiosResponse = await axiosInstance.put(
      APIS.note.createOrUpdateNote(imageId),
      data,
      {
        signal,
      },
    );

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(response.data?.message || "Failed to update note");
    }

    const responseData = response.data;
    toast.success("Updated note");

    return responseData.data;
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};
