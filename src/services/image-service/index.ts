import axios, { AxiosResponse, HttpStatusCode } from "axios";
import { APIS } from "@/shared/routes";
import { handleAxiosError } from "@/shared/utils";
import { toast } from "sonner";
import { Image } from "@/types/dashboard";

export const addImageToDocument = async (
  session: string,
  data: FormData,
  signal?: AbortSignal,
): Promise<Image[] | undefined> => {
  try {
    toast.loading("Attaching image to document...");

    const response: AxiosResponse = await axios.post(
      APIS.image.addImageToDocument,
      data,
      {
        headers: { "Content-Type": "multipart/form-data", session },
        signal,
      },
    );

    if (response.status !== HttpStatusCode.Created) {
      throw new Error(response.data?.message || "Failed to add image");
    }

    const responseData = response.data;
    toast.success("Successfully attached image to document!");

    return responseData.data;
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const updateImageOrder = async (
  token: string,
  body: {
    oldIndex: number;
    newIndex: number;
    documentId: number;
  },
  signal?: AbortSignal,
) => {
  try {
    toast.loading("Updating image order...");

    const response: AxiosResponse = await axios.put(
      APIS.image.updateImageOrder,
      body,
      { signal, headers: { Authorization: `Bearer ${token}` } },
    );

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(response.data?.message || "Failed to update image order");
    }
    const responseData = response.data;
    toast.success(responseData.message || "Image order updated successfully!");

    return responseData.data;
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const updateImage = async (
  session: string,
  data: { image_id: number; image_name: string },
  signal?: AbortSignal,
) => {
  try {
    toast.loading("Updating Image...");

    const response: AxiosResponse = await axios.put(
      APIS.image.updateImage,
      data,
      { headers: { session }, signal },
    );

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(response.data?.message || "Failed to update image");
    }

    const responseData = response.data;
    toast.success("Successfully updated image!");

    return responseData.image;
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const deleteImage = async (
  session: string,
  body: Record<"id" | "document_id", number>,
  signal?: AbortSignal,
): Promise<Image | undefined> => {
  try {
    toast.loading("Deleting Image from document...");

    const response: AxiosResponse = await axios.delete(
      APIS.image.deleteImageFromDocument,
      { data: body, signal, headers: { session } },
    );

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(response.data?.message || "Failed to delete image");
    }

    const responseData = response.data;
    toast.success("Successfully deleting Image from document!");

    return responseData.data;
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};
