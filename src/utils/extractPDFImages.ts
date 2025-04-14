import type * as PDFJS from "pdfjs-dist";
import { toast } from "sonner";

/**
 * Converts a base64 string to a File object with the specified filename.
 *
 * @param base64Data - The base64 encoded data of the file.
 * @param fileName - The name to assign to the created file.
 * @param forceOrientation - If specified, force the image to this orientation.
 * @param rotationDegrees - If specified, rotate the image by this many degrees.
 * @returns A File object representing the base64 data.
 */
function convertBase64ToFile(
  base64Data: string,
  fileName: string,
  forceOrientation?: string,
  rotationDegrees?: number,
): File {
  const base64String = base64Data.split(",")[1];
  const byteCharacters = atob(base64String);
  const byteArray = new Uint8Array(byteCharacters.length);

  for (let i = 0; i < byteCharacters.length; i++) {
    byteArray[i] = byteCharacters.charCodeAt(i);
  }

  const blob = new Blob([byteArray], { type: "image/png" });

  const file = new File([blob], fileName, {
    type: "image/png",
    lastModified: new Date().getTime(),
  });

  if (forceOrientation) {
    Object.defineProperty(file, "forcedOrientation", {
      value: forceOrientation,
      writable: false,
    });
  }

  if (rotationDegrees !== undefined) {
    Object.defineProperty(file, "rotationDegrees", {
      value: rotationDegrees,
      writable: false,
    });
  }

  return file;
}

/**
 * Converts an array of base64 encoded strings into an array of File objects.
 *
 * @param base64Array - The array of base64 encoded strings.
 * @param pdfName - The name of the PDF file (used for naming the image files).
 * @param forceOrientations - If specified, force each image to the corresponding orientation.
 * @param rotationDegrees - If specified, rotate each image by the corresponding degrees.
 * @returns An array of File objects created from the base64 strings.
 */
function convertBase64ArrayToFileArray(
  base64Array: string[],
  pdfName: string,
  forceOrientations?: string[],
  rotationDegrees?: number[],
): File[] {
  const fileArray: File[] = [];
  const basePdfName = pdfName.replace(/\.[^/.]+$/, "");

  base64Array.forEach((base64Data: string, index: number) => {
    const fileName = `${basePdfName}-image-${index + 1}.png`;
    const forceOrientation = forceOrientations && forceOrientations[index];
    const rotation = rotationDegrees && rotationDegrees[index];

    const file = convertBase64ToFile(
      base64Data,
      fileName,
      forceOrientation,
      rotation,
    );

    fileArray.push(file);
  });

  return fileArray;
}

/**
 * Analyzes a transformation matrix to determine the rotation angle.
 *
 * @param matrix - The transformation matrix from the PDF.
 * @returns The rotation angle in degrees.
 */
function getRotationFromMatrix(matrix: number[]): number {
  if (!matrix || matrix.length < 6) {
    return 0;
  }

  const a = matrix[0];
  const b = matrix[1];

  let angle = Math.atan2(b, a);

  let degrees = (angle * 180) / Math.PI;

  if (degrees < 0) {
    degrees += 360;
  }

  const normalizedDegrees = Math.round(degrees / 90) * 90;
  return normalizedDegrees % 360;
}

/**
 * Determines the orientation and rotation of an image within the PDF context.
 *
 * @param imageWidth - The width of the image.
 * @param imageHeight - The height of the image.
 * @param pageWidth - The width of the page containing the image.
 * @param pageHeight - The height of the page containing the image.
 * @param operatorList - The PDF operator list to analyze for transformation matrices.
 * @param imageIndex - The index of the image in the operator list.
 * @returns An object containing the orientation and rotation information.
 */
function determineImageOrientationAndRotation(
  imageWidth: number,
  imageHeight: number,
  pageWidth: number,
  pageHeight: number,
  operatorList: any,
  imageIndex: number,
): { orientation: string; rotationDegrees: number } {
  let orientation = imageWidth > imageHeight ? "Landscape" : "Portrait";
  let rotationDegrees = 0;

  if (operatorList.fnArray && operatorList.argsArray) {
    const { OPS } = (window as any).pdfjsLib;

    let imageOp = -1;
    for (let i = 0; i < operatorList.fnArray.length; i++) {
      if (operatorList.fnArray[i] === OPS.paintImageXObject) {
        if (imageIndex === 0) {
          imageOp = i;
          break;
        }
        imageIndex--;
      }
    }

    if (imageOp > 0) {
      let lastTransformMatrix: number[] | null = null;

      for (let i = imageOp - 1; i >= 0; i--) {
        if (operatorList.fnArray[i] === OPS.transform) {
          lastTransformMatrix = operatorList.argsArray[i];
          break;
        } else if (operatorList.fnArray[i] === OPS.restoreGraphicsState) {
          break;
        }
      }

      if (lastTransformMatrix) {
        rotationDegrees = getRotationFromMatrix(lastTransformMatrix);

        if (rotationDegrees === 90 || rotationDegrees === 270) {
          orientation = imageWidth > imageHeight ? "Portrait" : "Landscape";
        }
      }
    }
  }

  const isPageLandscape = pageWidth > pageHeight;

  if (rotationDegrees === 180) {
    const isImageLandscape = imageWidth > imageHeight;
  }

  return { orientation, rotationDegrees };
}

/**
 * Applies orientation and rotation corrections to an image.
 *
 * @param imageDataUrl - The base64 data URL of the image.
 * @param desiredOrientation - The desired orientation ('Portrait' or 'Landscape').
 * @param rotationDegrees - The rotation to apply in degrees.
 * @returns A Promise that resolves to the corrected image as a base64 data URL.
 */
// Modify the correctImageOrientationAndRotation function to preserve the full image dimensions

async function correctImageOrientationAndRotation(
  imageDataUrl: string,
  desiredOrientation: string,
  rotationDegrees: number,
): Promise<string> {
  return new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const isCurrentlyLandscape = img.width > img.height;
      const isCurrentlyPortrait = img.height > img.width;
      const needsOrientationChange =
        (desiredOrientation === "Portrait" && isCurrentlyLandscape) ||
        (desiredOrientation === "Landscape" && isCurrentlyPortrait);

      if (!needsOrientationChange && rotationDegrees === 0) {
        resolve(imageDataUrl);
        return;
      }

      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");

      if (!ctx) {
        resolve(imageDataUrl);
        return;
      }

      if (rotationDegrees === 90 || rotationDegrees === 270) {
        canvas.width = img.height;
        canvas.height = img.width;
      } else {
        canvas.width = img.width;
        canvas.height = img.height;
      }

      ctx.save();

      ctx.translate(canvas.width / 2, canvas.height / 2);

      // Apply rotation
      let totalRotation = rotationDegrees;
      if (needsOrientationChange) {
        totalRotation += 180;
      }

      totalRotation = totalRotation % 360;
      if (totalRotation < 0) totalRotation += 360;

      const rotationRadians = (totalRotation * Math.PI) / 180;
      ctx.rotate(rotationRadians);

      ctx.drawImage(
        img,
        -img.width / 2,
        -img.height / 2,
        img.width,
        img.height,
      );

      ctx.restore();

      resolve(canvas.toDataURL("image/png", 1.0));
    };

    img.src = imageDataUrl;
  });
}

interface ExtractPDFImagesResult {
  files: File[];
  loading: boolean;
  error: Error | null;
}

interface ImageWithMetadata {
  base64: string;
  pdfName: string;
  desiredOrientation: string;
  rotationDegrees: number;
}

/**
 * Extracts images from the provided PDF files and converts them to File objects.
 *
 * @param pdfFiles - An array of PDF files from which to extract images.
 * @returns An object containing the extracted image files, loading status, and any errors encountered during extraction.
 */
const extractPDFImages = async (
  pdfFiles: File[],
): Promise<ExtractPDFImagesResult> => {
  let loading = true;
  let error: Error | null = null;
  let currentPdfName = "";
  toast.loading("Please wait a moment for Leo to extract images from this PDF");

  try {
    const pdfjsLib = await import("pdfjs-dist");
    (window as any).pdfjsLib = pdfjsLib;
    pdfjsLib.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

    const imagesWithMetadata: ImageWithMetadata[] = [];

    for (const pdfFile of pdfFiles) {
      let pdf: PDFJS.PDFDocumentProxy | null = null;
      currentPdfName = pdfFile.name;

      try {
        const arrayBuffer = await pdfFile.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        pdf = await loadingTask.promise;

        const pdfMetadata = await pdf.getMetadata();
        const pageDirectionMatches: Record<
          number,
          { isPageLandscape: boolean }
        > = {};

        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
          const page = await pdf.getPage(pageNum);

          const viewport = page.getViewport({ scale: 1.0 });
          const pageWidth = viewport.width;
          const pageHeight = viewport.height;
          const isPageLandscape = pageWidth > pageHeight;

          pageDirectionMatches[pageNum] = { isPageLandscape };

          const operatorList = await page.getOperatorList();
          const { OPS } = pdfjsLib;

          if (!OPS) {
            throw new Error("PDF.js OPS not defined");
          }

          let imageIndex = 0;

          for (let i = 0; i < operatorList.fnArray.length; i++) {
            const fn = operatorList.fnArray[i];
            const args = operatorList.argsArray[i];

            if (fn === OPS.paintImageXObject) {
              const imgRef = args[0] as string;

              if (imgRef) {
                try {
                  interface PDFImage {
                    bitmap?: ImageBitmap;
                    data?: Uint8ClampedArray;
                    width: number;
                    height: number;
                  }

                  const image = await new Promise<PDFImage>(
                    (resolve, reject) => {
                      page.objs.get(imgRef, (data: PDFImage | null) => {
                        if (data) {
                          resolve(data);
                        } else {
                          reject(new Error(`Image data not found`));
                        }
                      });
                    },
                  );

                  const { orientation, rotationDegrees } =
                    determineImageOrientationAndRotation(
                      image.width,
                      image.height,
                      pageWidth,
                      pageHeight,
                      operatorList,
                      imageIndex,
                    );

                  imageIndex++;

                  const canvas = document.createElement("canvas");
                  canvas.width = image.width;
                  canvas.height = image.height;
                  const ctx = canvas.getContext("2d");

                  if (!ctx) continue;

                  let imageDataUrl = "";

                  if (image.bitmap) {
                    canvas.width = image.width;
                    canvas.height = image.height;
                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                    ctx.drawImage(
                      image.bitmap,
                      0,
                      0,
                      image.width,
                      image.height,
                    );
                    imageDataUrl = canvas.toDataURL("image/png", 1.0);
                  } else if (image.data && image.width && image.height) {
                    canvas.width = image.width;
                    canvas.height = image.height;
                    // Handle pixel data
                    const imgData = ctx.createImageData(
                      image.width,
                      image.height,
                    );
                    const targetPixels = imgData.data;
                    const sourcePixels = image.data;
                    let targetIndex = 0;
                    let sourceIndex = 0;

                    for (let y = 0; y < image.height; y++) {
                      for (let x = 0; x < image.width; x++) {
                        targetPixels[targetIndex++] =
                          sourcePixels[sourceIndex++];
                        targetPixels[targetIndex++] =
                          sourcePixels[sourceIndex++];
                        targetPixels[targetIndex++] =
                          sourcePixels[sourceIndex++];
                        targetPixels[targetIndex++] = 255; // Alpha channel
                      }
                    }

                    ctx.putImageData(imgData, 0, 0);
                    imageDataUrl = canvas.toDataURL();
                  }

                  if (imageDataUrl) {
                    let correctedRotation = rotationDegrees;

                    if (correctedRotation === 180) {
                      correctedRotation = 0;
                    }

                    imagesWithMetadata.push({
                      base64: imageDataUrl,
                      pdfName: currentPdfName,
                      desiredOrientation: orientation,
                      rotationDegrees: correctedRotation,
                    });
                  }
                } catch (imgError) {
                  console.error("Error processing image:", imgError);
                  continue;
                }
              }
            }
          }
          page.cleanup();
        }
      } catch (fileError) {
        console.error("Error processing PDF file:", fileError);
        continue;
      } finally {
        if (pdf) {
          try {
            await pdf.destroy();
          } catch (_) {
            // Silently handle destroy errors
          }
        }
      }
    }

    const correctedImages: {
      base64: string;
      pdfName: string;
      desiredOrientation: string;
      rotationDegrees: number;
    }[] = [];

    for (const img of imagesWithMetadata) {
      const correctedImageData = await correctImageOrientationAndRotation(
        img.base64,
        img.desiredOrientation,
        img.rotationDegrees,
      );

      correctedImages.push({
        base64: correctedImageData,
        pdfName: img.pdfName,
        desiredOrientation: img.desiredOrientation,
        rotationDegrees: img.rotationDegrees,
      });
    }

    let files: File[] = [];
    const imagesByPdf: Record<
      string,
      { base64: string; desiredOrientation: string; rotationDegrees: number }[]
    > = {};

    correctedImages.forEach((item) => {
      if (!imagesByPdf[item.pdfName]) {
        imagesByPdf[item.pdfName] = [];
      }
      imagesByPdf[item.pdfName].push({
        base64: item.base64,
        desiredOrientation: item.desiredOrientation,
        rotationDegrees: item.rotationDegrees,
      });
    });

    for (const [pdfName, images] of Object.entries(imagesByPdf)) {
      const base64Array = images.map((img) => img.base64);
      const orientations = images.map((img) => img.desiredOrientation);
      const rotations = images.map((img) => img.rotationDegrees);

      const pdfFiles = convertBase64ArrayToFileArray(
        base64Array,
        pdfName,
        orientations,
        rotations,
      );
      files = [...files, ...pdfFiles];
    }

    return { files, loading: false, error: null };
  } catch (extractionError) {
    error =
      extractionError instanceof Error
        ? extractionError
        : new Error("Unknown error during PDF image extraction");
    return { files: [], loading: false, error };
  } finally {
    loading = false;
    toast.dismiss();
    toast.success("Extracted images successfully");
  }
};

export default extractPDFImages;
