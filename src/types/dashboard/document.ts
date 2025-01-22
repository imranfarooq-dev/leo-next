import { Image } from "@/types/dashboard/image";
import { AddDocumentStage, AddImageDocumentStage } from "@/shared/constants";

export type Document = {
  id: string;
  user_id: string;
  document_name: string;
  creator_name: string | null;
  date: string | null;
  type: string | null;
  archive: string | null;
  collection: string | null;
  box: string | null;
  folder: string | null;
  identifier: string | null;
  rights: string | null;
  created_at: string;
  updated_at: string;
  images: Image[];
};

export type DocumentDetail = {
  document_name: string;
  creator_name: string;
  date: string;
  rights: string;
};

export type AdditionalDocumentDetail = {
  archive: string;
  collection: string;
  box: string;
  folder: string;
  identifier: string;
};

export type AddDocument = {
  images: File[];
  selectedImages: Map<string, File>;
  modalStage: AddDocumentStage;
  documentDetail: DocumentDetail;
  selectedLists: string[];
  additionalDocumentDetail: AdditionalDocumentDetail;
};

export type AddDocumentImage = {
  images: File[];
  selectedImages: Map<string, File>;
  modalStage: AddImageDocumentStage;
  selectedDocument: Document;
};

export type DocumentPagination = {
  documents: Document[];
  currentPage: number;
  totalPages: number;
  totalDocuments: number;
};
