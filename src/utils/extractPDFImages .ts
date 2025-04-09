import type * as PDFJS from "pdfjs-dist";

/**
 * Converts a base64 string to a File object with the specified filename.
 *
 * @param base64Data - The base64 encoded data of the file.
 * @param fileName - The name to assign to the created file.
 * @returns A File object representing the base64 data.
 */

function convertBase64ToFile(base64Data: string, fileName: string): File {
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

  return file;
}

/**
 * Converts an array of base64 encoded strings into an array of File objects.
 *
 * @param base64Array - The array of base64 encoded strings.
 * @param pdfName - The name of the PDF file (used for naming the image files).
 * @returns An array of File objects created from the base64 strings.
 */

function convertBase64ArrayToFileArray(
  base64Array: string[],
  pdfName: string,
): File[] {
  const fileArray: File[] = [];

  const basePdfName = pdfName.replace(/\.[^/.]+$/, "");

  base64Array.forEach((base64Data: string, index: number) => {
    const fileName = `${basePdfName}-image-${index + 1}.png`;
    const file = convertBase64ToFile(base64Data, fileName);
    fileArray.push(file);
  });

  return fileArray;
}

interface ExtractPDFImagesResult {
  files: File[];
  loading: boolean;
  error: Error | null;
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
  const allExtractedImages: string[] = [];
  let currentPdfName = "";

  try {
    const pdfjsLib = await import("pdfjs-dist");
    pdfjsLib.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

    const imagesWithSource: { base64: string; pdfName: string }[] = [];

    for (const pdfFile of pdfFiles) {
      let pdf: PDFJS.PDFDocumentProxy | null = null;
      currentPdfName = pdfFile.name;

      const pdfExtractedImages: string[] = [];

      try {
        const arrayBuffer = await pdfFile.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        pdf = await loadingTask.promise;

        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
          const page = await pdf.getPage(pageNum);
          const operatorList = await page.getOperatorList();
          const { OPS } = pdfjsLib;

          if (!OPS) {
            throw new Error("PDF.js OPS not defined");
          }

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

                  if (image && image.bitmap) {
                    const canvas = document.createElement("canvas");
                    const ctx = canvas.getContext("2d");
                    canvas.width = image.width;
                    canvas.height = image.height;

                    if (ctx) {
                      ctx.drawImage(image.bitmap, 0, 0);
                      const imageDataUrl = canvas.toDataURL();
                      pdfExtractedImages.push(imageDataUrl);
                    }
                  } else if (image.data && image.width && image.height) {
                    const canvas = document.createElement("canvas");
                    canvas.width = image.width;
                    canvas.height = image.height;
                    const ctx = canvas.getContext("2d");

                    if (ctx) {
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
                          targetPixels[targetIndex++] = 255;
                        }
                      }

                      ctx.putImageData(imgData, 0, 0);
                      const imageDataUrl = canvas.toDataURL();
                      pdfExtractedImages.push(imageDataUrl);
                    }
                  }
                } catch (imgError) {
                  continue;
                }
              }
            }
          }
          page.cleanup();
        }

        pdfExtractedImages.forEach((img) => {
          imagesWithSource.push({ base64: img, pdfName: currentPdfName });
        });
      } catch (fileError) {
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

    let files: File[] = [];

    const imagesByPdf: Record<string, string[]> = {};

    imagesWithSource.forEach((item) => {
      if (!imagesByPdf[item.pdfName]) {
        imagesByPdf[item.pdfName] = [];
      }
      imagesByPdf[item.pdfName].push(item.base64);
    });

    for (const [pdfName, images] of Object.entries(imagesByPdf)) {
      const pdfFiles = convertBase64ArrayToFileArray(images, pdfName);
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
  }
};

export default extractPDFImages;
