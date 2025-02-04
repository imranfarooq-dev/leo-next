import { TranscriptionJobStatus } from "@/shared/constants";
import { TranscriptionStatus } from "@/shared/constants";

export type ImageSummary = {
  id: string;
  document_id: string;
  image_name: string | null;
  order: number;
  thumbnail_url: string | null;
};

export type ImageDetails = {
  image_url: string;
  transcription_id: string | null;
  ai_transcription_text: string | null;
  current_transcription_text: string | null;
  transcription_status: TranscriptionStatus | null;
  transcription_job_status: TranscriptionJobStatus | null;
  note_id: string | null;
  notes_text: string | null;
};

export type Image = ImageSummary & ImageDetails;

export type ImageOrder = {
  id: string;
  order: number;
};
