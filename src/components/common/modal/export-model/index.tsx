import { FC, useCallback, useMemo } from "react";
import Image from "next/image";
import classNames from "classnames";
import { CheckCircle } from "lucide-react";
import { toast } from "sonner";

import Modal from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import MutedCross from "@/assets/icon/muted-cross.svg";

import { useExportStore } from "@/stores/useExportStore";
import { useTableStore } from "@/stores/useTableStore";
import { useDocumentStore } from "@/stores/useDocumentStore";
import { ToolTip } from "@/components/ui/tooltip";

const ExportModal: FC = () => {
  const {
    isExportModalOpen,
    contentType,
    format,
    selectedImages,
    setExportOptions,
    setSelectedImages,
    closeExportModel,
    handleExport: exportSelected,
  } = useExportStore();

  const { selectedDocuments } = useTableStore();
  const { documentSummaries } = useDocumentStore();

  const closeModal = useCallback(() => {
    closeExportModel();
  }, [closeExportModel]);

  const filteredItems = useMemo(
    () => documentSummaries.filter((_, idx) => selectedDocuments[idx]),
    [documentSummaries, selectedDocuments],
  );

  const toggleImageSelection = useCallback(
    (imgId: string) => {
      setSelectedImages((prev) =>
        prev.some((img) => img.imgId === imgId)
          ? prev.filter((img) => img.imgId !== imgId)
          : [...prev, { imgId }],
      );
    },
    [setSelectedImages],
  );

  const handleExport = useCallback(() => {
    if (contentType === "images" && selectedImages.length === 0) {
      toast.warning("Please select at least one image to export.");
      return;
    }

    if (filteredItems.length === 0) {
      toast.warning("Please select at least one document to export.");
      return;
    }

    exportSelected();
  }, [contentType, selectedImages, filteredItems, exportSelected]);

  const renderFormatButtons = () => {
    const options =
      contentType === "images"
        ? ["pdf", "jpeg"]
        : contentType === "transcripts"
          ? ["pdf", "word", "txt"]
          : ["pdf", "word"];

    return options.map((f) => (
      <Button
        key={f}
        variant={format === f ? "default" : "outline"}
        onClick={() => setExportOptions(contentType, f as any)}
      >
        {f.toUpperCase()}
      </Button>
    ));
  };

  return (
    <Modal className="!overflow-auto" isOpen={isExportModalOpen}>
      <div className="mx-auto flex max-h-[80vh] w-full max-w-4xl flex-col gap-6 overflow-auto">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <p className="text-2xl font-bold">Export Data</p>
            <span className="rounded-full bg-gray-100 px-2 py-1 text-sm">
              {selectedImages.length} images selected
            </span>
          </div>
          <Button variant="text" className="!p-1" onClick={closeModal}>
            <Image
              src={MutedCross}
              alt="Close"
              width={30}
              height={30}
              unoptimized
            />
          </Button>
        </div>

        <div className="flex flex-col gap-4 overflow-hidden">
          {/* Content Type Selection */}
          <div className="flex flex-col gap-2">
            <label className="font-medium">Select content to export:</label>
            <div className="flex flex-wrap gap-3">
              {["images", "transcripts", "both"].map((type) => (
                <Button
                  key={type}
                  variant={contentType === type ? "default" : "outline"}
                  onClick={() => setExportOptions(type as any, format)}
                >
                  Export {type.charAt(0).toUpperCase() + type.slice(1)}
                </Button>
              ))}
            </div>
          </div>

          {/* Format Selection */}
          <div className="flex flex-col gap-2">
            <label className="font-medium">Select format:</label>
            <div className="flex flex-wrap gap-3">{renderFormatButtons()}</div>
          </div>

          {/* Image Selection */}
          <div className="mt-2 flex flex-1 flex-col gap-4 overflow-y-auto pb-4">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="font-medium">Select images to export:</h3>
              {selectedImages.length > 0 && (
                <Button variant="outline" onClick={() => setSelectedImages([])}>
                  Clear Selection
                </Button>
              )}
            </div>

            {filteredItems.length === 0 ? (
              <div className="rounded-lg border border-dashed p-4 text-center">
                No documents selected. Please select documents from the table.
              </div>
            ) : (
              filteredItems.map((doc, docIndex) => (
                <div key={docIndex} className="rounded-lg border p-3">
                  <h2 className="mb-2 text-lg font-semibold">
                    {doc.document_name}
                  </h2>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                    {doc.images.map((img, idx) => {
                      const isSelected = selectedImages.some(
                        (s) => s.imgId === img.id,
                      );
                      return (
                        <div
                          key={idx}
                          className={classNames(
                            "group relative cursor-pointer rounded-lg border-2 p-1",
                            isSelected
                              ? "border-primary"
                              : "border-transparent hover:border-gray-300",
                          )}
                          onClick={() => toggleImageSelection(img.id)}
                        >
                          <ToolTip
                            className="break-words break-all"
                            label={img.image_name || ""}
                          >
                            <div className="relative h-24 w-full">
                              <Image
                                src={img.thumbnail_url!}
                                alt={img.image_name!}
                                fill
                                sizes="(max-width: 600px) 100vw, 50vw"
                                className="rounded object-cover"
                              />
                              {isSelected && (
                                <div className="absolute right-1 top-1 rounded-full bg-primary p-1">
                                  <CheckCircle
                                    size={16}
                                    className="text-white"
                                  />
                                </div>
                              )}
                              <div className="absolute inset-0 bg-black bg-opacity-0 transition-opacity group-hover:bg-opacity-10" />
                            </div>
                          </ToolTip>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="mt-auto border-t pt-4">
          <div className="flex items-center justify-between">
            <span className="text-sm">
              {selectedImages.length} images selected for export
            </span>
            <div className="flex gap-3">
              <Button variant="outline" onClick={closeModal}>
                Cancel
              </Button>
              <Button variant="default" onClick={handleExport}>
                Export
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default ExportModal;
