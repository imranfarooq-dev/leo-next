import { AxiosResponse, HttpStatusCode } from "axios";
import { APIS } from "@/shared/routes";
import { handleAxiosError } from "@/shared/utils";
import { toast } from "sonner";
import { ImageOrder, Image } from "@/types/dashboard/image";
import axiosInstance from "@/configs/axios";

export const fetchImageById = async (
  imageId: string,
  signal?: AbortSignal,
): Promise<Image | undefined> => {
  toast.loading("Fetching image...", {
    dismissible: true,
  });
  try {
    const response = await axiosInstance.get(
      APIS.image.fetchImageById(imageId),
      {
        signal,
      },
    );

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

export const createImages = async (
  document_id: string,
  image_names: string[],
  signal?: AbortSignal,
): Promise<Image[] | undefined> => {
  try {
    toast.loading("Creating image(s)...");

    const response: AxiosResponse = await axiosInstance.post(
      APIS.image.createImages,
      { document_id, image_names },
      { signal },
    );

    if (response.status !== HttpStatusCode.Created) {
      throw new Error(response.data?.message || "Failed to create image(s)");
    }

    const responseData = response.data;
    toast.success("Created image(s)");

    return responseData.data;
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const updateImageOrder = async (
  documentId: string,
  body: { updates: { id: string; order: number }[] },
  signal?: AbortSignal,
): Promise<void> => {
  try {
    toast.loading("Updating image order...");

    const response: AxiosResponse = await axiosInstance.put(
      APIS.image.updateImageOrder(documentId),
      body,
      { signal },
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
  imageId: string,
  data: { image_name: string },
  signal?: AbortSignal,
) => {
  try {
    toast.loading("Updating image...");

    const response: AxiosResponse = await axiosInstance.put(
      APIS.image.updateImage(imageId),
      data,
      { signal },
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
  imageId: string,
  signal?: AbortSignal,
): Promise<ImageOrder[] | undefined> => {
  try {
    toast.loading("Deleting image from item...");

    const response: AxiosResponse = await axiosInstance.delete(
      APIS.image.deleteImageFromDocument(imageId),
      { signal },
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
