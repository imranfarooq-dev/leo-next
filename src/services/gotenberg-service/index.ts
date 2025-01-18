import { toast } from "sonner";
import axios, { HttpStatusCode } from "axios";
import { APIS } from "@/shared/routes";
import { handleAxiosError } from "@/shared/utils";

export const handleExportImage = async (
  token: string,
  image_id: number | string,
  signal?: AbortSignal,
) => {
  toast.loading("Exporting Document...", {
    dismissible: true,
  });
  try {
    const response = await axios.post(
      APIS.gotenberg.exportImage(image_id),
      {},
      {
        headers: { Authorization: `Bearer ${token}` },
        responseType: "blob",
        signal,
      },
    );

    if (response.status !== HttpStatusCode.Created) {
      throw new Error("Failed to export Document");
    }

    return response;
  } catch (error) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const handleDocumentExport = async (
  session: string,
  documentIds: Array<string | number>,
  signal?: AbortSignal,
) => {
  toast.loading(
    "Exporting Documents. This may take a while, please be patient...",
    {
      dismissible: true,
    },
  );
  try {
    const response = await axios.post(
      APIS.gotenberg.exportDocuments,
      { documentIds },
      {
        headers: { session },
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
