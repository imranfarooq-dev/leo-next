import { ImageSummary } from "@/types/dashboard/image";
import { AddDocumentStage, AddImageDocumentStage } from "@/shared/constants";

export type DocumentSummary = {
  id: string;
  user_id: string;
  document_name: string;
  creator_name: string | null;
  date: string | null;
  identifier: string | null;
  created_at: string | null;
  updated_at: string | null;
  number_of_images_draft: number;
  number_of_images_transcribed: number;
  number_of_images_finalised: number;
  thumbnail_url: string | null;
};

export type DocumentDetails = {
  archive: string | null;
  box: string | null;
  collection: string | null;
  folder: string | null;
  rights: string | null;
  type: string | null;
  images: ImageSummary[];
};

export type Document = DocumentSummary & DocumentDetails;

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
  selectedDocument: DocumentSummary | null;
};

export type DocumentPagination = {
  documents: DocumentSummary[];
  currentPage: number;
  totalPages: number;
  totalDocuments: number;
};
