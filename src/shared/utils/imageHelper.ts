type ImageInfo = {
  width: number;
  height: number;
  fileSize: string;
};

export const getImageSizeString = async (imageUrl: string) => {
  const data = await getImageInfo(imageUrl);
  if (!data) return "";

  return `${data.width}x${data.height}, ${data.fileSize}`;
};

export const getImageInfo = async (
  imageUrl: string,
): Promise<ImageInfo | null> => {
  try {
    const response = await fetch(imageUrl);
    const blob = await response.blob();
    const fileSize = blob.size; // File size in bytes

    const img = new Image();
    img.src = imageUrl;

    return new Promise((resolve, reject) => {
      img.onload = () => {
        const width = img.width;
        const height = img.height;
        const formattedFileSize = formatFileSize(fileSize);
        resolve({ width, height, fileSize: formattedFileSize });
      };

      img.onerror = (error) => {
        reject(`Failed to load image: ${error}`);
      };
    });
  } catch (error) {
    console.error("Failed to get image information:", error);
    return null;
  }
};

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
