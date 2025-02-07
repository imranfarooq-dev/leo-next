import { create } from "zustand";
import { DocumentSummary, Document } from "@/types/dashboard";

interface DocumentState {
  documentSummaries: DocumentSummary[];
  showDocumentMetadata: Document | null;
  selectedImageId: string | null;
  setDocumentSummaries: (documentSummaries: DocumentSummary[]) => void;
  setShowDocumentMetadata: (showDocumentMetadata: Document | null) => void;
  setSelectedImageId: (selectedImageId: string | null) => void;
  deleteDocument: (documentId: string) => void;
}

export const useDocumentStore = create<DocumentState>((set) => ({
  documentSummaries: [],
  showDocumentMetadata: null,
  selectedImageId: null,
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
}));
