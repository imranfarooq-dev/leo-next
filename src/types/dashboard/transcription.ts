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
