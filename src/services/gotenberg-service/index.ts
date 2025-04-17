import { toast } from "sonner";
import { HttpStatusCode } from "axios";
import { APIS } from "@/shared/routes";
import { handleAxiosError } from "@/shared/utils";
import axiosInstance from "@/configs/axios";
import { SelectedImage } from "@/stores/useExportStore";

export const handleExportImage = async (
  image_id: string,
  signal?: AbortSignal,
) => {
  toast.loading("Exporting item...", {
    dismissible: true,
  });
  try {
    const response = await axiosInstance.post(
      APIS.gotenberg.exportImage(image_id),
      {},
      {
        responseType: "blob",
        signal,
      },
    );

    if (response.status !== HttpStatusCode.Created) {
      throw new Error("Failed to export item");
    }

    return response;
  } catch (error) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const handleDocumentExport = async (
  documentIds: Array<string>,
  signal?: AbortSignal,
) => {
  toast.loading("Exporting items...", {
    dismissible: true,
  });
  try {
    const response = await axiosInstance.post(
      APIS.gotenberg.exportDocuments,
      { documentIds },
      {
        signal,
        responseType: "blob",
      },
    );

    if (response.status !== HttpStatusCode.Created) {
      throw new Error("Failed to convert to PDF");
    }

    return response;
  } catch (error) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const handleImagesExport = async (
  payload: {
    selectedImages: SelectedImage[];
    contentType: string;
    format: string;
    imgId: string;
  },
  signal?: AbortSignal,
) => {
  toast.loading("Exporting item(s)...", {
    dismissible: true,
  });
  try {
    const response = await axiosInstance.post(
      APIS.gotenberg.exportImages,
      payload,
      {
        signal,
        responseType: "blob",
        headers: {
          Accept:
            payload.format === "pdf"
              ? "application/pdf"
              : payload.format === "txt"
                ? "text/plain"
                : "application/zip",
          "Content-Type": "application/json",
        },
      },
    );

    if (
      response.status !== HttpStatusCode.Created &&
      response.status !== HttpStatusCode.Accepted &&
      response.status !== HttpStatusCode.Ok
    ) {
      throw new Error("Failed to export images");
    }

    return response;
  } catch (error) {
    console.error(error);
    handleAxiosError(error);
    return null; // Return null on error to handle gracefully
  } finally {
    toast.dismiss();
  }
};
