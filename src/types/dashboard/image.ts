import { ImageStatus, TranscriptionJobStatus } from "@/shared/constants";
import { TranscriptionStatus } from "@/shared/constants";

export type BaseImage = {
  id: string;
  document_id: string;
  image_name: string | null;
  status: ImageStatus;
  order: number;
  thumbnail_url: string | null;
  transcription_status: TranscriptionStatus | null;
  note_exists: boolean;
};

export type Image = BaseImage & {
  image_url?: string;
  transcription_id?: string | null;
  ai_transcription_text?: string | null;
  current_transcription_text?: string | null;
  transcription_job_status?: TranscriptionJobStatus | null;
  note_id?: string | null;
  notes_text?: string | null;
};

export type ImageOrder = {
  id: string;
  order: number;
};
