import { TranscriptionStatus } from "@/shared/constants";

export type Transcription = {
  ai_transcription_text: string;
  current_transcription_text: string;
  id: number;
  image_id: number;
  transcription_status: TranscriptionStatus;
  created_at: string;
  updated_at: string;
};
