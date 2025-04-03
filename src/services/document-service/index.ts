import { AxiosResponse, HttpStatusCode } from "axios";
import { APIS } from "@/shared/routes";
import { handleAxiosError } from "@/shared/utils";
import { toast } from "sonner";
import { Document } from "@/types/dashboard";
import { DocumentPagination, CreateDocument } from "@/types/dashboard/document";
import axiosInstance from "@/configs/axios";

export const addDocument = async (
  data: CreateDocument,
  signal?: AbortSignal,
): Promise<Document | undefined> => {
  try {
    toast.loading("Creating item...");
    const response: AxiosResponse = await axiosInstance.post(
      APIS.document.createDocument,
      data,
      {
        signal,
      },
    );

    if (response.status !== HttpStatusCode.Created) {
      throw new Error(response.data?.message || "Failed to create item");
    }

    toast.success("Created item");
    return response.data.data;
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const fetchDocuments = async (
  params: { page: number; limit: number },
  signal?: AbortSignal,
): Promise<DocumentPagination | undefined> => {
  toast.loading("Fetching items...", {
    dismissible: true,
  });
  try {
    const response = await axiosInstance.get(APIS.document.fetchDocument, {
      signal,
      params,
    });

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(response.data?.message || "Failed to fetch items");
    }

    const responseData = response.data;
    toast.success(responseData.message || "Fetched items");

    return responseData.data;
  } catch (error) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const fetchDocumentById = async (
  documentId: string,
  signal?: AbortSignal,
): Promise<Document | undefined> => {
  toast.loading("Fetching item...", {
    dismissible: true,
  });
  try {
    const response = await axiosInstance.get(
      APIS.document.fetchDocumentById(documentId),
      {
        signal,
      },
    );

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(response.data?.message || "Failed to fetch item");
    }

    const responseData = response.data;
    toast.success(responseData.message || "Fetched item");

    return responseData.data;
  } catch (error) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const fetchDocumentSummaryById = async (
  documentId: string,
  signal?: AbortSignal,
): Promise<Document | undefined> => {
  toast.loading("Fetching item...", {
    dismissible: true,
  });
  try {
    const response = await axiosInstance.get(
      APIS.document.fetchDocumentSummaryById(documentId),
      {
        signal,
      },
    );

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(response.data?.message || "Failed to fetch item");
    }

    const responseData = response.data;
    toast.success(responseData.message || "Fetched item");

    return responseData.data;
  } catch (error) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const updateDocument = async (
  documentId: string,
  body: Record<keyof Document, string>,
  signal?: AbortSignal,
) => {
  toast.loading("Updating item...");
  try {
    const response: AxiosResponse = await axiosInstance.put(
      APIS.document.updateDocument(documentId),
      body,
      {
        signal,
      },
    );

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(response.data?.message || "Failed to update item");
    }

    const { data } = response;
    toast.success(data.message || "Updated item");
  } catch (error) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const deleteDocument = async (
  documentId: string,
  signal?: AbortSignal,
): Promise<Document | undefined> => {
  toast.loading("Deleting item...");
  try {
    const response: AxiosResponse = await axiosInstance.delete(
      APIS.document.deleteDocument(documentId),
      {
        signal,
      },
    );

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(response.data?.message || "Failed to delete item");
    }

    const { data } = response;
    toast.success(data.message || "Deleted item");

    return data.data.document;
  } catch (error) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};
