import axios, { AxiosResponse, HttpStatusCode } from "axios";
import { APIS } from "@/shared/routes";
import { handleAxiosError } from "@/shared/utils";
import { toast } from "sonner";
import { Note } from "@/types/dashboard/note";

export const updateNote = async (
  session: string,
  imageId: string,
  data: {
    notes_text?: string | null;
  },
  signal?: AbortSignal,
): Promise<Note | undefined> => {
  try {
    toast.loading("Updating note...");

    console.log("Updating note", imageId, data);

    const response: AxiosResponse = await axios.put(
      APIS.note.createOrUpdateNote(imageId),
      data,
      {
        headers: { session },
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
