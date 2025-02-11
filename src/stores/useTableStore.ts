import { create } from "zustand";
import { PaginationState } from "@tanstack/react-table";

interface TableState {
  selectedDocuments: Record<number, boolean>;
  pagination: PaginationState;
  documentCount: number;
  setSelectedDocuments: (selectedDocuments: Record<number, boolean>) => void;
  setPagination: (pagination: PaginationState) => void;
  setDocumentCount: (documentCount: number) => void;
  resetTable: () => void;
}

export const useTableStore = create<TableState>((set) => ({
  selectedDocuments: {},
  pagination: {
    pageIndex: 0,
    pageSize: 10,
  },
  documentCount: 0,
  setSelectedDocuments: (selectedDocuments: Record<number, boolean>) =>
    set({ selectedDocuments }),
  setPagination: (pagination: PaginationState) => set({ pagination }),
  setDocumentCount: (documentCount: number) => set({ documentCount }),
  resetTable: () =>
    set({
      selectedDocuments: {},
      pagination: { pageIndex: 0, pageSize: 10 },
      documentCount: 0,
    }),
}));
