import { handleAxiosError } from "@/shared/utils";
import axios, { HttpStatusCode } from "axios";
import { APIS } from "@/shared/routes";
import {
  SearchDocumentAndList,
  TranscriptSearchByDocument,
  NoteSearchByDocument,
} from "@/types/dashboard/search";

export const search = async (
  session: string,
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
    const response = await axios.get(APIS.search.searchDocumentAndList, {
      headers: { session },
      params,
      signal,
    });

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(response.data?.message || "Failed to search");
    }

    console.log(response.data.search);

    return response.data.search;
  } catch (error: unknown) {
    handleAxiosError(error);
  }
};
