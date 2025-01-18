import axios, { AxiosResponse, HttpStatusCode } from "axios";
import { APIS } from "@/shared/routes";
import { handleAxiosError } from "@/shared/utils";
import { toast } from "sonner";
import { Note } from "@/types/dashboard/note";

export const updateNote = async (
  session: string,
  data: {
    image_id: number;
    notes_text?: string | null;
  },
  signal?: AbortSignal,
): Promise<Note | undefined> => {
  try {
    toast.loading("Updating note...");

    const response: AxiosResponse = await axios.put(
      APIS.note.createOrUpdateNote,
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
    toast.success("Successfully updated note!");

    return responseData.data;
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};
