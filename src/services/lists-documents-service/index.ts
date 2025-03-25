import { handleAxiosError } from "@/shared/utils";
import { toast } from "sonner";
import { AxiosResponse, HttpStatusCode } from "axios";
import axiosInstance from "@/configs/axios";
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
  documentId: string,
  signal?: AbortSignal,
) => {
  try {
    toast.loading("Fetching items...");

    const response: AxiosResponse = await axiosInstance.get(
      APIS.listsDocuments.fetchDocumentLists(documentId),
      { signal },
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
  listId: string,
  params: { limit: number; page: number },
  signal: AbortSignal,
) => {
  try {
    toast.loading("Fetching items...");

    const response: AxiosResponse = await axiosInstance.get(
      APIS.listsDocuments.fetchUserDocumentsByList(listId),
      {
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
  documentId: string,
  body: {
    add_list_ids: string[];
    remove_list_ids: string[];
  },
  signal?: AbortSignal,
): Promise<void> => {
  try {
    toast.loading("Updating item lists...");

    const response: AxiosResponse = await axiosInstance.put(
      APIS.listsDocuments.updateDocumentLists(documentId),
      body,
      { signal },
    );

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(response.data?.message || "Failed to update item lists");
    }

    toast.success("Updated item lists");
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};
