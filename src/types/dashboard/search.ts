import { TranscriptionStatus } from "@/shared/constants";

export enum SearchDocumentAndListTypeEnum {
  Document = "document",
  List = "list",
}

export type SearchDocumentAndList = {
  id: string;
  name: string;
  type: SearchDocumentAndListTypeEnum;
};

export type TranscriptionSearchTranscription = {
  id: number;
  current_transcription_text: string | null;
  ai_transcription_text: string;
  transcription_status: TranscriptionStatus;
};

export type NoteSearchNote = {
  id: number;
  notes_text: string;
};

export type NoteSearchImage = {
  id: number;
  image_name: string;
  image_url: string;
  note: NoteSearchNote;
};

export type TranscriptionSearchImage = {
  id: number;
  image_name: string;
  image_url: string;
  transcription: TranscriptionSearchTranscription;
};

export type TranscriptSearch = {
  id: number;
  document_name: string;
  images: TranscriptionSearchImage[];
};

export type NoteSearch = {
  id: number;
  document_name: string;
  images: NoteSearchImage[];
};
