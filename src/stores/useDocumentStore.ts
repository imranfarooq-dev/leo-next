import { create } from "zustand";
import {
  DocumentSummary,
  Document,
  AddDocumentImage,
  ImageSummary,
} from "@/types/dashboard";
import { AddImageDocumentStage } from "@/shared/constants";

interface DocumentState {
  documentSummaries: DocumentSummary[];
  showDocumentMetadata: Document | null;
  selectedImageId: string | null;
  addImageDocument: AddDocumentImage;
  showAddImageDocumentModal: boolean;
  setDocumentSummaries: (documentSummaries: DocumentSummary[]) => void;
  setShowDocumentMetadata: (showDocumentMetadata: Document | null) => void;
  setSelectedImageId: (selectedImageId: string | null) => void;
  deleteDocument: (documentId: string) => void;
  updateDocumentMetadata: (
    documentId: string,
    metadata: Partial<Document>,
  ) => void;
  setAddImageDocument: (addImageDocument: AddDocumentImage) => void;
  setShowAddImageDocumentModal: (showAddImageDocumentModal: boolean) => void;
  deleteImage: (imageId: string) => void;
  setImagesTranscribed: (imageIds: string[]) => void;
  addImagesToDocument: (documentId: string, images: ImageSummary[]) => void;
  resetAddImageDocument: () => void;
}

export const useDocumentStore = create<DocumentState>((set) => ({
  documentSummaries: [],
  showDocumentMetadata: null,
  selectedImageId: null,
  addImageDocument: {
    images: [],
    selectedImages: new Map(),
    modalStage: AddImageDocumentStage.UploadImage,
    selectedDocument: null,
  },
  showAddImageDocumentModal: false,

  setDocumentSummaries: (documentSummaries) => set({ documentSummaries }),

  setShowDocumentMetadata: (showDocumentMetadata) =>
    set({ showDocumentMetadata }),

  setSelectedImageId: (selectedImageId) => set({ selectedImageId }),

  deleteDocument: (documentId) =>
    set((state) => ({
      documentSummaries: state.documentSummaries.filter(
        (document) => document.id !== documentId,
      ),
    })),

  updateDocumentMetadata: (documentId, metadata) =>
    set((state) => {
      if (documentId === state.showDocumentMetadata?.id) {
        state.showDocumentMetadata = {
          ...state.showDocumentMetadata,
          ...metadata,
        };
      }
      state.documentSummaries = state.documentSummaries.map((document) =>
        document.id === documentId ? { ...document, ...metadata } : document,
      );
      return {
        documentSummaries: state.documentSummaries,
        showDocumentMetadata: state.showDocumentMetadata,
      };
    }),

  setAddImageDocument: (addImageDocument) => set({ addImageDocument }),

  setShowAddImageDocumentModal: (showAddImageDocumentModal) =>
    set({ showAddImageDocumentModal }),

  deleteImage: (imageId) =>
    set((state) => {
      let showDocumentMetadata = state.showDocumentMetadata;

      if (showDocumentMetadata) {
        showDocumentMetadata.images = showDocumentMetadata.images.filter(
          (image) => image.id !== imageId,
        );
      }

      return {
        showDocumentMetadata: showDocumentMetadata,
      };
    }),

  setImagesTranscribed: (imageIds) =>
    set((state) => {
      // TODO: Add this logic when we've sorted things out more.
      return state;
    }),

  addImagesToDocument: (documentId, images) =>
    set((state) => {
      if (state.showDocumentMetadata?.id === documentId) {
        state.showDocumentMetadata.images = [
          ...state.showDocumentMetadata.images,
          ...images,
        ];
      }
      return state;
    }),

  resetAddImageDocument: () =>
    set((state) => ({
      addImageDocument: {
        modalStage: AddImageDocumentStage.UploadImage,
        selectedImages: new Map(),
        images: [],
        selectedDocument: null,
      },
    })),
}));
