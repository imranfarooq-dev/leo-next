import { Transcription } from "@/types/dashboard/transcription";
import { Note } from "@/types/dashboard/note";

export type Image = {
  id: string;
  document_id: string;
  image_name: string;
  image_url: string;
  image_path: string;
  created_at: string;
  updated_at: string;
  transcriptions: Transcription | null;
  notes: Note | null;
};
