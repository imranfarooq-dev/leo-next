import { create } from "zustand";
import {
  Document,
  AddDocumentImage,
  Image,
  AddDocument,
} from "@/types/dashboard";
import {
  AddDocumentStage,
  AddImageDocumentStage,
  TranscriptionJobStatus,
  TranscriptionStatus,
} from "@/shared/constants";

interface DocumentState {
  documentSummaries: Document[];
  showDocumentMetadata: Document | null;
  currentDocument: Document | null;
  selectedImageId: string | null;
  addImageDocument: AddDocumentImage;
  showAddImageDocumentModal: boolean;
  showAddDocumentModal: boolean;
  addDocument: AddDocument;
  setDocumentSummaries: (documentSummaries: Document[]) => void;
  setShowDocumentMetadata: (showDocumentMetadata: Document | null) => void;
  setCurrentDocument: (currentDocument: Document | null) => void;
  setSelectedImageId: (selectedImageId: string | null) => void;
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
  setImagesTranscribing: (imageIds: string[]) => void;
  setImagesTranscribed: (imageIds: string[]) => void;
  addImagesToDocument: (documentId: string, images: Image[]) => void;
  resetAddImageDocument: () => void;
  updateImages: (
    updates: { imageId: string; properties: Partial<Image> }[],
  ) => void;
  updateImage: (imageId: string, properties: Partial<Image>) => void;
  resetAddDocument: () => void;
  addNewDocument: (document: Document) => void;
  handleSaveClick: () => Promise<void> | undefined;
  setHandleSaveClick: (func: () => Promise<void>) => void;
}

export const useDocumentStore = create<DocumentState>()((set) => ({
  documentSummaries: [],
  showDocumentMetadata: null,
  currentDocument: null,
  selectedImageId: null,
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

  setCurrentDocument: (currentDocument) => set({ currentDocument }),

  setSelectedImageId: (selectedImageId) => set({ selectedImageId }),

  deleteDocument: (documentId) =>
    set((state) => ({
      documentSummaries: state.documentSummaries.filter(
        (document) => document.id !== documentId,
      ),
      showDocumentMetadata:
        state.showDocumentMetadata?.id === documentId
          ? null
          : state.showDocumentMetadata,
      currentDocument:
        state.currentDocument?.id === documentId ? null : state.currentDocument,
    })),

  updateDocumentMetadata: (documentId, metadata) =>
    set((state) => {
      if (documentId === state.showDocumentMetadata?.id) {
        state.showDocumentMetadata = {
          ...state.showDocumentMetadata,
          ...metadata,
        };
      }
      if (documentId === state.currentDocument?.id) {
        state.currentDocument = {
          ...state.currentDocument,
          ...metadata,
        };
      }
      state.documentSummaries = state.documentSummaries.map((document) =>
        document.id === documentId ? { ...document, ...metadata } : document,
      );
      return {
        documentSummaries: state.documentSummaries,
        showDocumentMetadata: state.showDocumentMetadata,
        currentDocument: state.currentDocument,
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
      const updatedShowDocumentMetadata = state.showDocumentMetadata && {
        ...state.showDocumentMetadata,
        images: state.showDocumentMetadata.images.filter(
          (image) => image.id !== imageId,
        ),
      };

      const updatedCurrentDocument = state.currentDocument && {
        ...state.currentDocument,
        images: state.currentDocument.images.filter(
          (image) => image.id !== imageId,
        ),
      };

      const updatedDocumentSummaries = state.documentSummaries.map(
        (document) => ({
          ...document,
          images: document.images.filter((image) => image.id !== imageId),
        }),
      );

      return {
        showDocumentMetadata: updatedShowDocumentMetadata,
        currentDocument: updatedCurrentDocument,
        documentSummaries: updatedDocumentSummaries,
      };
    }),

  setImagesTranscribing: (imageIds) =>
    set((state) => {
      const updatedDocumentSummaries = state.documentSummaries.map(
        (document) => ({
          ...document,
          images: document.images.map((image) =>
            imageIds.includes(image.id)
              ? {
                  ...image,
                  transcription_job_status: TranscriptionJobStatus.InProgress,
                }
              : image,
          ),
        }),
      );

      const updatedCurrentDocument = state.currentDocument && {
        ...state.currentDocument,
        images: state.currentDocument.images.map((image) =>
          imageIds.includes(image.id)
            ? {
                ...image,
                transcription_job_status: TranscriptionJobStatus.InProgress,
              }
            : image,
        ),
      };

      const updatedShowDocumentMetadata = state.showDocumentMetadata && {
        ...state.showDocumentMetadata,
        images: state.showDocumentMetadata.images.map((image) =>
          imageIds.includes(image.id)
            ? {
                ...image,
                transcription_job_status: TranscriptionJobStatus.InProgress,
              }
            : image,
        ),
      };

      return {
        documentSummaries: updatedDocumentSummaries,
        currentDocument: updatedCurrentDocument,
        showDocumentMetadata: updatedShowDocumentMetadata,
      };
    }),

  setImagesTranscribed: (imageIds) =>
    set((state) => {
      const updatedDocumentSummaries = state.documentSummaries.map(
        (document) => ({
          ...document,
          images: document.images.map((image) =>
            imageIds.includes(image.id)
              ? {
                  ...image,
                  transcription_status: TranscriptionStatus.Transcribed,
                }
              : image,
          ),
        }),
      );

      const updatedCurrentDocument = state.currentDocument && {
        ...state.currentDocument,
        images: state.currentDocument.images.map((image) =>
          imageIds.includes(image.id)
            ? {
                ...image,
                transcription_status: TranscriptionStatus.Transcribed,
              }
            : image,
        ),
      };

      const updatedShowDocumentMetadata = state.showDocumentMetadata && {
        ...state.showDocumentMetadata,
        images: state.showDocumentMetadata.images.map((image) =>
          imageIds.includes(image.id)
            ? {
                ...image,
                transcription_status: TranscriptionStatus.Transcribed,
              }
            : image,
        ),
      };

      return {
        documentSummaries: updatedDocumentSummaries,
        currentDocument: updatedCurrentDocument,
        showDocumentMetadata: updatedShowDocumentMetadata,
      };
    }),

  addImagesToDocument: (documentId, images) =>
    set((state) => {
      const updatedShowDocumentMetadata =
        state.showDocumentMetadata?.id === documentId
          ? {
              ...state.showDocumentMetadata,
              images: [...state.showDocumentMetadata.images, ...images],
            }
          : state.showDocumentMetadata;

      const updatedCurrentDocument =
        state.currentDocument?.id === documentId
          ? {
              ...state.currentDocument,
              images: [...state.currentDocument.images, ...images],
            }
          : state.currentDocument;

      const updatedDocumentSummaries = state.documentSummaries.map(
        (document) =>
          document.id === documentId
            ? { ...document, images: [...document.images, ...images] }
            : document,
      );

      return {
        showDocumentMetadata: updatedShowDocumentMetadata,
        currentDocument: updatedCurrentDocument,
        documentSummaries: updatedDocumentSummaries,
      };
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

  updateImages: (updates: { imageId: string; properties: Partial<Image> }[]) =>
    set((state) => {
      // Create a lookup map for faster access
      const updateMap = new Map(
        updates.map((update) => [update.imageId, update.properties]),
      );

      // Helper function to update images array
      const updateImagesArray = (images: Image[]) =>
        images.map((image) => {
          const update = updateMap.get(image.id);
          return update ? ({ ...image, ...update } as Image) : image;
        });

      // Update all document states at once
      return {
        showDocumentMetadata: state.showDocumentMetadata && {
          ...state.showDocumentMetadata,
          images: updateImagesArray(state.showDocumentMetadata.images),
        },
        currentDocument: state.currentDocument && {
          ...state.currentDocument,
          images: updateImagesArray(state.currentDocument.images),
        },
        documentSummaries: state.documentSummaries.map((document) => ({
          ...document,
          images: updateImagesArray(document.images),
        })),
      };
    }),

  updateImage: (imageId: string, properties: Partial<Image>) =>
    set((state) => {
      // Create a lookup map for faster access
      const updates = [{ imageId, properties }];
      const updateMap = new Map(
        updates.map((update) => [update.imageId, update.properties]),
      );

      // Helper function to update images array
      const updateImagesArray = (images: Image[]) =>
        images.map((image) => {
          const update = updateMap.get(image.id);
          return update ? ({ ...image, ...update } as Image) : image;
        });

      // Update all document states at once
      return {
        showDocumentMetadata: state.showDocumentMetadata && {
          ...state.showDocumentMetadata,
          images: updateImagesArray(state.showDocumentMetadata.images),
        },
        currentDocument: state.currentDocument && {
          ...state.currentDocument,
          images: updateImagesArray(state.currentDocument.images),
        },
        documentSummaries: state.documentSummaries.map((document) => ({
          ...document,
          images: updateImagesArray(document.images),
        })),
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
  handleSaveClick: () => undefined,
  setHandleSaveClick: (func) => {
    set({ handleSaveClick: func });
  },
}));
