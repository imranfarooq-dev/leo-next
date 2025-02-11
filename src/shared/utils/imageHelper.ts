export const formatFileSize = (sizeInBytes: number): string => {
  const units = ["bytes", "KB", "MB", "GB", "TB"];
  let size = sizeInBytes;
  let unitIndex = 0;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }

  return `${size.toFixed(2)} ${units[unitIndex]}`;
};

export const imageUrlToFile = async (
  imageUrl: string,
): Promise<File | undefined> => {
  try {
    const response = await fetch(imageUrl);

    if (!response.ok) {
      throw new Error(`Failed to fetch image. Status: ${response.status}`);
    }

    const blob = await response.blob();

    return new File([blob], "aiFile", { type: blob.type });
  } catch (error) {
    console.error(`Error in imageUrlToFile: ${error}`);
  }
};
