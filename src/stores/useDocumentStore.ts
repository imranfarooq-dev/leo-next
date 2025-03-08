import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  Document,
  AddDocumentImage,
  Image,
  AddDocument,
} from "@/types/dashboard";
import { AddDocumentStage, AddImageDocumentStage } from "@/shared/constants";

interface DocumentState {
  documentSummaries: Document[];
  showDocumentMetadata: Document | null;
  selectedImageId: string | null;
  addImageDocument: AddDocumentImage;
  showAddImageDocumentModal: boolean;
  showAddDocumentModal: boolean;
  addDocument: AddDocument;
  selectedImage: Image | null;
  setDocumentSummaries: (documentSummaries: Document[]) => void;
  setShowDocumentMetadata: (showDocumentMetadata: Document | null) => void;
  setSelectedImageId: (selectedImageId: string | null) => void;
  setSelectedImage: (selectedImage: Image | null) => void;
  deleteDocument: (documentId: string) => void;
  updateDocumentMetadata: (
    documentId: string,
    metadata: Partial<Document>,
  ) => void;
  setAddImageDocument: (addImageDocument: AddDocumentImage) => void;
  setShowAddImageDocumentModal: (showAddImageDocumentModal: boolean) => void;
  setShowAddDocumentModal: (showAddDocumentModal: boolean) => void;
  setAddDocument: (addDocument: AddDocument) => void;
  deleteImage: (imageId: string) => void;
  setImagesTranscribed: (imageIds: string[]) => void;
  addImagesToDocument: (documentId: string, images: Image[]) => void;
  resetAddImageDocument: () => void;
  updateImage: (imageId: string, properties: Partial<Image>) => void;
  resetAddDocument: () => void;
  addNewDocument: (document: Document) => void;
}

export const useDocumentStore = create<DocumentState>()(
  persist(
    (set) => ({
      documentSummaries: [],
      showDocumentMetadata: null,
      selectedImageId: null,
      selectedImage: null,
      addImageDocument: {
        images: [],
        selectedImages: new Map(),
        modalStage: AddImageDocumentStage.UploadImage,
        selectedDocument: null,
      },
      showAddImageDocumentModal: false,
      showAddDocumentModal: false,
      addDocument: {
        images: [],
        selectedImages: new Map(),
        selectedLists: [] as string[],
        modalStage: AddDocumentStage.UploadImage,
        documentDetail: {
          document_name: "",
          creator_name: "",
          date: "",
          rights: "",
        },
        additionalDocumentDetail: {
          archive: "",
          collection: "",
          box: "",
          folder: "",
          identifier: "",
        },
      },

      setDocumentSummaries: (documentSummaries) => set({ documentSummaries }),

      setShowDocumentMetadata: (showDocumentMetadata) =>
        set({ showDocumentMetadata }),

      setSelectedImageId: (selectedImageId) => set({ selectedImageId }),

      setSelectedImage: (selectedImage) => set({ selectedImage }),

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
            document.id === documentId
              ? { ...document, ...metadata }
              : document,
          );
          return {
            documentSummaries: state.documentSummaries,
            showDocumentMetadata: state.showDocumentMetadata,
          };
        }),

      setAddImageDocument: (addImageDocument) => set({ addImageDocument }),

      setShowAddDocumentModal: (showAddDocumentModal) =>
        set({ showAddDocumentModal }),

      setAddDocument: (addDocument) => set({ addDocument }),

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

      updateImage: (imageId, properties) =>
        set((state) => {
          if (!state.showDocumentMetadata) return {};

          state.showDocumentMetadata.images =
            state.showDocumentMetadata.images.map((image) =>
              image.id === imageId ? { ...image, ...properties } : image,
            );

          return {
            showDocumentMetadata: state.showDocumentMetadata,
          };
        }),

      resetAddDocument: () =>
        set((state) => ({
          addDocument: {
            images: [],
            selectedImages: new Map(),
            selectedLists: [] as string[],
            modalStage: AddDocumentStage.UploadImage,
            documentDetail: {
              document_name: "",
              creator_name: "",
              date: "",
              rights: "",
            },
            additionalDocumentDetail: {
              archive: "",
              collection: "",
              box: "",
              folder: "",
              identifier: "",
            },
          },
        })),

      addNewDocument: (document) =>
        set((state) => ({
          documentSummaries: [document, ...state.documentSummaries],
        })),
    }),
    {
      name: "document-store",
      skipHydration: true,
    },
  ),
);
