import { handleAxiosError } from "@/shared/utils";
import axios, { HttpStatusCode } from "axios";
import { APIS } from "@/shared/routes";
import { SearchMode } from "@/shared/constants";

export const search = async (
  session: string,
  params: {
    search_keyword: string;
    search_mode: SearchMode;
  },
  signal?: AbortSignal,
) => {
  try {
    const response = await axios.get(APIS.search.searchDocumentAndList, {
      headers: { session },
      params,
      signal,
    });

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(response.data?.message || "Failed to search");
    }

    return response.data.search;
  } catch (error: unknown) {
    handleAxiosError(error);
  }
};
