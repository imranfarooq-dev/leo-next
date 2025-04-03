import { useState, useCallback, DragEvent } from "react";

type UseDragAndDropResult = {
  isDragging: boolean;
  handleDragEnter: (e: DragEvent) => void;
  handleDragLeave: (e: DragEvent) => void;
  handleDragOver: (e: DragEvent) => void;
  handleDrop: (e: DragEvent) => void;
  droppedFiles: File[] | null;
  clearDroppedFiles: () => void;
};

const MAX_FILE_SIZE_MB = 50;
const ALLOWED_FILE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/jpg",
  "image/heic",
  "image/heif",
  // "application/pdf",
];

export const useDragAndDropFiles = (): UseDragAndDropResult => {
  const [isDragging, setIsDragging] = useState(false);
  const [droppedFiles, setDroppedFiles] = useState<File[] | null>(null);

  const validateFiles = useCallback((files: FileList): File[] => {
    const validatedFiles: File[] = [];
    for (const file of Array.from(files)) {
      if (
        ALLOWED_FILE_TYPES.includes(file.type) &&
        file.size / (1024 * 1024) <= MAX_FILE_SIZE_MB
      ) {
        validatedFiles.push(file);
      }
    }
    return validatedFiles;
  }, []);

  const handleDragEnter = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const clearDroppedFiles = useCallback(() => {
    setDroppedFiles(null);
  }, []);

  const handleDrop = useCallback(
    (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      const files = e.dataTransfer.files;
      if (files && files.length > 0) {
        const validatedFiles = validateFiles(files);
        if (validatedFiles.length > 0) {
          setDroppedFiles(validatedFiles);
        }
      }
    },
    [validateFiles],
  );

  return {
    isDragging,
    handleDragEnter,
    handleDragLeave,
    handleDragOver,
    handleDrop,
    droppedFiles,
    clearDroppedFiles,
  };
};
