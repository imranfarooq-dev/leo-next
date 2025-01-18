import { handleAxiosError } from "@/shared/utils";
import { toast } from "sonner";
import axios, { AxiosResponse, HttpStatusCode } from "axios";
import { APIS } from "@/shared/routes";

export type DocumentItem = {
  list_id: number;
  created: boolean;
};

export type RemovedDocumentItem = {
  list_id: number;
  deleted: boolean;
};

export const fetchDocumentLists = async (
  params: { document_id: number },
  session: string,
  signal?: AbortSignal,
) => {
  try {
    toast.loading("Fetching Document Lists...");

    const response: AxiosResponse = await axios.get(
      APIS.listsDocuments.fetchDocumentLists,
      { headers: { session }, signal, params },
    );

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(
        response.data?.message || "Failed to fetch document lists",
      );
    }

    const responseData = response.data;
    toast.success(
      responseData.message || "Document Lists fetched successfully!",
    );

    return responseData.lists;
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const fetchDocumentByList = async (
  session: string,
  params: { list_id: number; limit: number; page: number },
  signal: AbortSignal,
) => {
  try {
    toast.loading("Fetching Documents...");

    const response: AxiosResponse = await axios.get(
      APIS.listsDocuments.fetchUserDocumentsByList,
      {
        headers: { session },
        signal,
        params,
      },
    );

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(response.data?.message || "Failed to fetch documents");
    }

    const responseData = response.data;
    toast.success("Documents Fetched Successfully!");

    return responseData.data;
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const updateDocumentLists = async (
  body: {
    document_id: number;
    add_list_ids: number[];
    remove_list_ids: number[];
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
    toast.loading("Updating Document Lists...");

    const response: AxiosResponse = await axios.put(
      APIS.listsDocuments.updateDocumentLists,
      body,
      { headers: { session }, signal },
    );

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(
        response.data?.message || "Failed to update document lists",
      );
    }

    const responseData = response.data;
    toast.success(
      responseData.message || "Document Lists updated successfully!",
    );

    return responseData.link;
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};
