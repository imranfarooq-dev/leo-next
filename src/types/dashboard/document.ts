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

export type AddDocument = {
  images: File[];
  selectedImages: Map<string, File>;
  modalStage: AddDocumentStage;
  documentDetails: DocumentDetails;
  selectedLists: string[];
};

export type AddDocumentImage = {
  images: File[];
  selectedImages: Map<string, File>;
  modalStage: AddImageDocumentStage;
  selectedDocument: Document;
};

export type DocumentPagination = {
  documents: DocumentSummary[];
  currentPage: number;
  totalPages: number;
  totalDocuments: number;
};
