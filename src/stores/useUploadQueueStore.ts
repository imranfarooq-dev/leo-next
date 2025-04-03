import { create } from "zustand";

export type UploadStatus = "pending" | "uploading" | "completed" | "error";

export interface UploadTask {
  id: string;
  file: File;
  imageId: string;
  documentId: string;
  documentName: string;
  transcribe: boolean;
  status: UploadStatus;
  progress: number;
  error?: string;
}

interface UploadQueueState {
  tasks: UploadTask[];
  maxConcurrent: number;
  isUploading: boolean;
  addTasks: (
    tasks: {
      imageId: string;
      file: File;
      documentId: string;
      documentName: string;
      transcribe: boolean;
    }[],
  ) => void;
  updateTaskStatus: (
    taskId: string,
    status: UploadStatus,
    error?: string,
  ) => void;
  updateTaskProgress: (taskId: string, progress: number) => void;
  removeTask: (taskId: string) => void;
  clearCompletedTasks: () => void;
}

export const useUploadQueueStore = create<UploadQueueState>()((set, get) => ({
  tasks: [],
  maxConcurrent: 5,
  isUploading: false,

  addTasks: (
    tasks: {
      imageId: string;
      file: File;
      documentId: string;
      documentName: string;
      transcribe: boolean;
    }[],
  ) => {
    const newTasks: UploadTask[] = tasks.map((task) => ({
      id: `${task.imageId}-${task.file.name}-${Date.now()}`,
      file: task.file,
      imageId: task.imageId,
      documentId: task.documentId,
      documentName: task.documentName,
      transcribe: task.transcribe,
      status: "pending",
      progress: 0,
    }));

    set((state) => ({
      tasks: [...state.tasks, ...newTasks],
    }));
  },

  updateTaskStatus: (taskId: string, status: UploadStatus, error?: string) => {
    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === taskId
          ? {
              ...task,
              status,
              error,
              progress: status === "completed" ? 100 : task.progress,
            }
          : task,
      ),
    }));
  },

  updateTaskProgress: (taskId: string, progress: number) => {
    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === taskId ? { ...task, progress } : task,
      ),
    }));
  },

  removeTask: (taskId: string) => {
    set((state) => ({
      tasks: state.tasks.filter((task) => task.id !== taskId),
    }));
  },

  clearCompletedTasks: () => {
    set((state) => ({
      tasks: state.tasks.filter(
        (task) => task.status !== "completed" && task.status !== "error",
      ),
    }));
  },
}));
