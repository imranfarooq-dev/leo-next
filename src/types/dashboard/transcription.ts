// Delete this file?

import {
  TranscriptionStatus,
  TranscriptionJobStatus,
} from "@/shared/constants";

export type Transcription = {
  id: string;
  ai_transcription_text: string | null;
  current_transcription_text: string | null;
  transcription_status: TranscriptionStatus;
  job_status: TranscriptionJobStatus;
};

export type TranscriptionJob = {
  created_at: string | null;
  external_job_id: string;
  id: string;
  image_id: string | null;
  status: TranscriptionJobStatus;
  transcript_text: string | null;
  updated_at: string | null;
};
