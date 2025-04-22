import { handleImagesExport } from "@/services/gotenberg-service";
import { toast } from "sonner";
import { create } from "zustand";

type ExportContentType = "images" | "transcripts" | "both";
export type ExportFormat = "pdf" | "zip" | "word" | "txt";

export type SelectedImage = {
  imgId: string;
  documentId?: string;
};

interface ExportState {
  isExportModalOpen: boolean;
  contentType: ExportContentType;
  format: ExportFormat;
  imgId: string;
  selectedImages: SelectedImage[];
  setExportModalOpen: (open: boolean) => void;
  setExportOptions: (
    contentType: ExportContentType,
    format: ExportFormat,
  ) => void;
  setSelectedImages: (
    images: SelectedImage[] | ((prev: SelectedImage[]) => SelectedImage[]),
  ) => void;
  resetExportOptions: () => void;
  closeExportModel: () => void;
  handleExport: () => void;
}

export const useExportStore = create<ExportState>((set, get) => ({
  isExportModalOpen: false,
  contentType: "images",
  format: "pdf",
  selectedImages: [],
  imgId: "",
  setExportModalOpen: (open) => {
    set({ isExportModalOpen: open });
  },
  setExportOptions: (contentType, format) => set({ contentType, format }),
  setSelectedImages: (images) => {
    if (typeof images === "function") {
      set((state) => ({
        selectedImages: images(state.selectedImages),
      }));
    } else {
      set({ selectedImages: images });
    }
  },
  resetExportOptions: () =>
    set({
      contentType: "images",
      format: "pdf",
      isExportModalOpen: false,
      selectedImages: [],
      imgId: "",
    }),
  closeExportModel: () => {
    set({
      isExportModalOpen: false,
      contentType: "images",
      format: "pdf",
      selectedImages: [],
    });
  },
  handleExport: async () => {
    const { contentType, format, selectedImages, imgId } = get();
    if (selectedImages.length > 1000) {
      toast.warning("You can export a maximum of 1000 items.");
      return;
    }

    try {
      const response = await handleImagesExport({
        selectedImages,
        contentType,
        format,
        imgId,
      });

      if (!response || !response.data) {
        toast.error("Export failed: No data received");
        return;
      }

      // Get content type from the response headers
      let fileType = response.headers["content-type"];

      // Determine the file extension based on the content type
      let extension;
      if (fileType.includes("pdf")) {
        extension = "pdf";
      } else if (fileType.includes("zip")) {
        extension = "zip";
      } else if (fileType.includes("text/plain")) {
        extension = "txt";
      } else if (
        fileType.includes(
          "vnd.openxmlformats-officedocument.wordprocessingml.document",
        )
      ) {
        extension = "docx";
      } else {
        // Default fallback
        extension = format || "unknown";
      }

      // Get filename from Content-Disposition header if available
      let filename = `export.${extension}`;
      const contentDisposition = response.headers["content-disposition"];
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="?([^"]*)"?/);
        if (filenameMatch && filenameMatch[1]) {
          filename = filenameMatch[1];
        }
      }

      const blob = new Blob([response.data], { type: fileType });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);
      toast.success(`Item(s) exported successfully`);
    } catch (err: any) {
      console.error("Export failed:", err);
      toast.error("Export failed: " + (err.message || "Unknown error"));
    }
    set({
      isExportModalOpen: false,
      contentType: "images",
      format: "pdf",
      selectedImages: [],
    });
  },
}));
