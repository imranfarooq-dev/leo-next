import axios, { AxiosResponse, HttpStatusCode } from "axios";
import { APIS } from "@/shared/routes";
import { handleAxiosError } from "@/shared/utils";
import { toast } from "sonner";
import { Document } from "@/types/dashboard";
import { DocumentPagination } from "@/types/dashboard/document";

export const addDocument = async (
  session: string,
  data: FormData,
  signal?: AbortSignal,
): Promise<Document | undefined> => {
  try {
    toast.loading("Creating document...");
    const response: AxiosResponse = await axios.post(
      APIS.document.createDocument,
      data,
      {
        headers: { "Content-Type": "multipart/form-data", session },
        signal,
      },
    );

    if (response.status !== HttpStatusCode.Created) {
      throw new Error(response.data?.message || "Failed to create document");
    }

    const responseData = response.data;
    toast.success("Document created successfully");

    return {
      ...responseData.data.document,
      images: responseData.data.images,
    };
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const fetchDocuments = async (
  session: string,
  params: { page: number; limit: number },
  signal?: AbortSignal,
): Promise<DocumentPagination | undefined> => {
  toast.loading("Fetching documents...", {
    dismissible: true,
  });
  try {
    const response = await axios.get(APIS.document.fetchDocument, {
      headers: { session },
      signal,
      params,
    });

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(response.data?.message || "Failed to fetch documents");
    }

    const responseData = response.data;
    toast.success(responseData.message || "Documents fetched successfully!");

    return responseData.data;
  } catch (error) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const fetchDocumentById = async (
  session: string,
  documentId: string | number,
  signal?: AbortSignal,
): Promise<Document | undefined> => {
  toast.loading("Fetching document...", {
    dismissible: true,
  });
  try {
    const response = await axios.get(
      APIS.document.fetchDocumentById(documentId),
      {
        headers: { session },
        signal,
      },
    );

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(response.data?.message || "Failed to fetch document");
    }

    const responseData = response.data;
    toast.success(responseData.message || "Document fetched successfully!");

    return responseData.data;
  } catch (error) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const updateDocument = async (
  session: string,
  documentId: number,
  body: Record<keyof Document, string | number>,
  signal?: AbortSignal,
) => {
  toast.loading("Updating document...");
  try {
    const response: AxiosResponse = await axios.put(
      APIS.document.updateDocument(documentId),
      body,
      {
        headers: { session },
        signal,
      },
    );

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(response.data?.message || "Failed to update document");
    }

    const { data } = response;
    toast.success(data.message || "Document updated successfully!");

    return data.data;
  } catch (error) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const deleteDocument = async (
  session: string,
  documentId: number,
  signal?: AbortSignal,
): Promise<Document | undefined> => {
  toast.loading("Deleting document...");
  try {
    const response: AxiosResponse = await axios.delete(
      APIS.document.deleteDocument(documentId),
      {
        headers: { session },
        signal,
      },
    );

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(response.data?.message || "Failed to delete document");
    }

    const { data } = response;
    toast.success(data.message || "Document deleted successfully!");

    return data.data.document;
  } catch (error) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};
