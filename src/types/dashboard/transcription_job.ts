import { TranscriptionJobStatus } from "@/shared/constants";

export type TranscriptionJob = {
  id: string;
  image_id: string;
  external_job_id: string;
  status: TranscriptionJobStatus;
  transcript_text: string;
  created_at: string;
  updated_at: string;
};
