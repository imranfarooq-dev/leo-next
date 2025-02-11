import axios, { AxiosResponse, HttpStatusCode } from "axios";
import { APIS } from "@/shared/routes";
import { handleAxiosError } from "@/shared/utils";
import { toast } from "sonner";
import { ImageSummary } from "@/types/dashboard";
import { ImageOrder, Image } from "@/types/dashboard/image";

export const fetchImageById = async (
  session: string,
  imageId: string,
  signal?: AbortSignal,
): Promise<Image | undefined> => {
  toast.loading("Fetching image...", {
    dismissible: true,
  });
  try {
    const response = await axios.get(APIS.image.fetchImageById(imageId), {
      headers: { session },
      signal,
    });

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(response.data?.message || "Failed to fetch image");
    }

    const responseData = response.data;
    toast.success(responseData.message || "Fetched image");

    return responseData.data;
  } catch (error) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const addImageToDocument = async (
  session: string,
  data: FormData,
  signal?: AbortSignal,
): Promise<ImageSummary[] | undefined> => {
  try {
    toast.loading("Adding image to item...");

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
    toast.success("Added image to item");

    return responseData.data;
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const updateImageOrder = async (
  token: string,
  documentId: string,
  body: { updates: { id: string; order: number }[] },
  signal?: AbortSignal,
): Promise<void> => {
  try {
    toast.loading("Updating image order...");

    const response: AxiosResponse = await axios.put(
      APIS.image.updateImageOrder(documentId),
      body,
      { signal, headers: { Authorization: `Bearer ${token}` } },
    );

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(response.data?.message || "Failed to update image order");
    }
    toast.success("Updated image order");
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const updateImage = async (
  session: string,
  imageId: string,
  data: { image_name: string },
  signal?: AbortSignal,
) => {
  try {
    toast.loading("Updating image...");

    const response: AxiosResponse = await axios.put(
      APIS.image.updateImage(imageId),
      data,
      { headers: { session }, signal },
    );

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(response.data?.message || "Failed to update image");
    }

    toast.success("Updated image");
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const deleteImage = async (
  session: string,
  imageId: string,
  signal?: AbortSignal,
): Promise<ImageOrder[] | undefined> => {
  try {
    toast.loading("Deleting image from item...");

    const response: AxiosResponse = await axios.delete(
      APIS.image.deleteImageFromDocument(imageId),
      { signal, headers: { session } },
    );

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(response.data?.message || "Failed to delete image");
    }

    const responseData = response.data;
    toast.success("Deleted image from item");

    return responseData.data;
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};
