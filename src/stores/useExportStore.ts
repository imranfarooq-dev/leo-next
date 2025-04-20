import { handleImagesExport } from "@/services/gotenberg-service";
import { toast } from "sonner";
import { create } from "zustand";

type ExportContentType = "images" | "transcripts" | "both";
export type ExportFormat = "pdf" | "zip" | "word" | "txt";

export type SelectedImage = {
  imgId: string;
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
      let fileType = response.headers["content-type"];
      if (!fileType) {
        fileType =
          format === "pdf"
            ? "application/pdf"
            : format === "word"
              ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              : "application/zip";
      }
      const blob = new Blob([response.data], { type: fileType });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;

      const extension =
        format === "pdf"
          ? "pdf"
          : format === "txt"
            ? "txt"
            : format === "word"
              ? "docx"
              : "zip";
      link.download = `export.${extension}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);
      toast.success(`item(s) exported`);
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
