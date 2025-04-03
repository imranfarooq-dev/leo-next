import { BaseImage, Image } from "@/types/dashboard/image";
import { AddDocumentStage, AddImageDocumentStage } from "@/shared/constants";

export type CreateDocument = {
  list_ids?: string[];
  document_name: string;
  creator_name?: string;
  date?: string;
  type?: string;
  archive?: string;
  collection?: string;
  box?: string;
  folder?: string;
  identifier?: string;
  rights?: string;
};

export type Document = {
  id: string;
  user_id?: string;
  document_name: string;
  creator_name: string | null;
  date: string | null;
  identifier: string | null;
  created_at: string | null;
  updated_at: string | null;
  archive: string | null;
  box: string | null;
  collection: string | null;
  folder: string | null;
  rights: string | null;
  type: string | null;
  images: (Image | BaseImage)[];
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
  selectedDocument: Document | null;
};

export type DocumentPagination = {
  documents: Document[];
  currentPage: number;
  totalPages: number;
  totalDocuments: number;
};
