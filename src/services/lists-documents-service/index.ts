import { handleAxiosError } from "@/shared/utils";
import { toast } from "sonner";
import axios, { AxiosResponse, HttpStatusCode } from "axios";
import { APIS } from "@/shared/routes";

export type DocumentItem = {
  list_id: string;
  created: boolean;
};

export type RemovedDocumentItem = {
  list_id: string;
  deleted: boolean;
};

export const fetchDocumentLists = async (
  params: { document_id: string },
  session: string,
  signal?: AbortSignal,
) => {
  try {
    toast.loading("Fetching items...");

    const response: AxiosResponse = await axios.get(
      APIS.listsDocuments.fetchDocumentLists,
      { headers: { session }, signal, params },
    );

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(response.data?.message || "Failed to fetch items");
    }

    const responseData = response.data;
    toast.success(responseData.message || "Fetched items");

    return responseData.lists;
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const fetchDocumentByList = async (
  session: string,
  params: { list_id: string; limit: number; page: number },
  signal: AbortSignal,
) => {
  try {
    toast.loading("Fetching items...");

    const response: AxiosResponse = await axios.get(
      APIS.listsDocuments.fetchUserDocumentsByList,
      {
        headers: { session },
        signal,
        params,
      },
    );

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(response.data?.message || "Failed to fetch items");
    }

    const responseData = response.data;
    toast.success("Fetched items");

    return responseData.data;
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const updateDocumentLists = async (
  body: {
    document_id: string;
    add_list_ids: string[];
    remove_list_ids: string[];
  },
  session: string,
  signal?: AbortSignal,
): Promise<
  | {
      documentAdded: DocumentItem[];
      documentRemoved: RemovedDocumentItem[];
    }
  | undefined
> => {
  try {
    toast.loading("Updating item lists...");

    const response: AxiosResponse = await axios.put(
      APIS.listsDocuments.updateDocumentLists,
      body,
      { headers: { session }, signal },
    );

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(response.data?.message || "Failed to update item lists");
    }

    const responseData = response.data;
    toast.success(responseData.message || "Updated item lists");

    return responseData.link;
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};
