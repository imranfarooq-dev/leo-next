import { toast } from "sonner";
import { HttpStatusCode } from "axios";
import { APIS } from "@/shared/routes";
import { handleAxiosError } from "@/shared/utils";
import axiosInstance from "@/configs/axios";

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
