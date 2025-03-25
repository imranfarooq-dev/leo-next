import { handleAxiosError } from "@/shared/utils";
import { HttpStatusCode } from "axios";
import { APIS } from "@/shared/routes";
import {
  SearchDocumentAndList,
  TranscriptSearchByDocument,
  NoteSearchByDocument,
} from "@/types/dashboard/search";
import axiosInstance from "@/configs/axios";

export const search = async (
  params: {
    search_keyword: string;
  },
  signal?: AbortSignal,
): Promise<
  | {
      items: SearchDocumentAndList[];
      notes: NoteSearchByDocument[];
      transcripts: TranscriptSearchByDocument[];
    }
  | undefined
> => {
  try {
    const response = await axiosInstance.get(
      APIS.search.searchDocumentAndList,
      {
        params,
        signal,
      },
    );

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(response.data?.message || "Failed to search");
    }

    return response.data.search;
  } catch (error: unknown) {
    handleAxiosError(error);
  }
};
