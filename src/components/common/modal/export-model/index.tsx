import { FC, useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import classNames from "classnames";
import { ChevronDown } from "lucide-react";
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

  const { documentSummaries, currentDocument, selectedImageId } =
    useDocumentStore();
  const { selectedDocuments } = useTableStore();

  const [isLoading, setIsLoading] = useState(false);
  const [expandedDocs, setExpandedDocs] = useState<Record<string, boolean>>({});

  const closeModal = useCallback(() => closeExportModel(), [closeExportModel]);

  const filteredItems = useMemo(
    () =>
      currentDocument
        ? [currentDocument]
        : documentSummaries.filter((_, i) => selectedDocuments[i]),
    [documentSummaries, selectedDocuments, currentDocument],
  );

  const toggleImageSelection = useCallback(
    (imgId: string) =>
      setSelectedImages((prev) =>
        prev.some((img) => img.imgId === imgId)
          ? prev.filter((img) => img.imgId !== imgId)
          : [
              ...prev,
              {
                imgId,
                documentId: filteredItems.find((doc) =>
                  doc.images.some((img) => img.id === imgId),
                )?.id,
              },
            ],
      ),
    [setSelectedImages],
  );

  const toggleDocExpansion = useCallback(
    (docId: string) =>
      setExpandedDocs((prev) => ({ ...prev, [docId]: !prev[docId] })),
    [],
  );
  const areAllImagesSelected = useCallback(
    (docId: string) => {
      const doc = filteredItems.find((d) => d.id === docId);
      return doc?.images.every((img) =>
        selectedImages.some((s) => s.imgId === img.id),
      );
    },
    [filteredItems, selectedImages],
  );

  const toggleSelectAllInDoc = useCallback(
    (docId: string) => {
      const doc = filteredItems.find((d) => d.id === docId);
      if (!doc) return;

      const allSelected = areAllImagesSelected(docId);
      if (allSelected) {
        setSelectedImages((prev) =>
          prev.filter(
            (img) => !doc.images.some((dImg) => dImg.id === img.imgId),
          ),
        );
      } else {
        setSelectedImages((prev) => [
          ...prev,
          ...doc.images
            .filter((img) => !prev.some((p) => p.imgId === img.id))
            .map((img) => ({ imgId: img.id, documentId: docId })),
        ]);
      }
    },
    [filteredItems, areAllImagesSelected, setSelectedImages],
  );

  useEffect(() => {
    if (!isExportModalOpen || selectedImages.length) return;
    const all =
      selectedImageId && currentDocument
        ? [{ imgId: selectedImageId }]
        : filteredItems.flatMap((doc) =>
            doc.images.map((img) => ({ imgId: img.id, documentId: doc.id })),
          );
    setSelectedImages(all);
  }, [isExportModalOpen, filteredItems, selectedImageId, currentDocument]);

  const handleExport = useCallback(async () => {
    if (contentType === "images" && !selectedImages.length)
      return toast.warning("Please select at least one item to export.");
    if (!filteredItems.length)
      return toast.warning("Please select at least one document to export.");
    setIsLoading(true);
    try {
      await exportSelected();
    } catch (err) {
      toast.error("Something went wrong during export.");
    } finally {
      setIsLoading(false);
    }
  }, [contentType, selectedImages, filteredItems, exportSelected]);

  const renderFormatButtons = useMemo(() => {
    const options =
      contentType === "images"
        ? ["pdf", "zip"]
        : contentType === "transcripts"
          ? ["pdf", "word", "txt"]
          : ["pdf", "word", "zip"];
    return options.map((label) => (
      <Button
        key={label}
        className={classNames({
          uppercase: label === "pdf" || label === "txt",
          capitalize: label !== "pdf" && label !== "txt",
        })}
        variant={format === label ? "default" : "outline"}
        onClick={() => setExportOptions(contentType, label as any)}
      >
        {label}
      </Button>
    ));
  }, [format, contentType, setExportOptions]);

  const isImageSelected = useCallback(
    (id: string) => selectedImages.some((i) => i.imgId === id),
    [selectedImages],
  );

  const getDocSelectedCount = useCallback(
    (id: string) => {
      const doc = filteredItems.find((d) => d.id === id);
      return (
        doc?.images.filter((img) =>
          selectedImages.some((s) => s.imgId === img.id),
        ).length || 0
      );
    },
    [filteredItems, selectedImages],
  );

  const Checkbox = ({
    checked,
    onChange,
    label,
  }: {
    checked: boolean;
    onChange: () => void;
    label?: string;
  }) => (
    <label
      className="flex cursor-pointer items-center gap-2"
      onClick={(e) => e.stopPropagation()}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className={classNames("size-4 cursor-pointer accent-primary")}
      />
      {label && <span className="text-sm">{label}</span>}
    </label>
  );

  return (
    <Modal className={classNames("!overflow-auto")} isOpen={isExportModalOpen}>
      <div
        className={classNames(
          "mx-auto flex max-h-[80vh] w-full max-w-4xl flex-col gap-6 overflow-auto",
        )}
      >
        <div className={classNames("flex items-start justify-between")}>
          <div className={classNames("flex items-center gap-2")}>
            <p className={classNames("text-2xl font-bold")}>Export data</p>
            <span
              className={classNames(
                "rounded-full bg-gray-100 px-2 py-1 text-sm",
              )}
            >
              {selectedImages.length}{" "}
              {selectedImages.length == 1 ? "image" : "images"} selected
            </span>
          </div>
          <Button
            variant="text"
            className={classNames("!p-1")}
            onClick={closeModal}
          >
            <Image
              src={MutedCross}
              alt="Close"
              width={30}
              height={30}
              unoptimized
            />
          </Button>
        </div>

        <div className={classNames("flex flex-col gap-4 overflow-hidden")}>
          <div className={classNames("flex flex-col gap-2")}>
            <label className={classNames("text-left font-medium")}>
              Select content to export:
            </label>
            <div className={classNames("flex flex-wrap gap-3")}>
              {["images", "transcripts", "both"].map((type) => (
                <Button
                  key={type}
                  variant={contentType === type ? "default" : "outline"}
                  onClick={() => setExportOptions(type as any, "pdf")}
                  className={classNames("capitalize")}
                >
                  {type}
                </Button>
              ))}
            </div>
          </div>

          <div className={classNames("flex flex-col gap-2")}>
            <label className={classNames("text-left font-medium")}>
              Select format:
            </label>
            <div className={classNames("flex flex-wrap gap-3")}>
              {renderFormatButtons}
            </div>
          </div>

          <div
            className={classNames(
              "mt-2 flex flex-1 flex-col gap-4 overflow-y-auto pb-4",
            )}
          >
            <h3 className={classNames("text-left font-medium")}>
              Select documents and images to export:
            </h3>

            {!filteredItems.length ? (
              <div
                className={classNames(
                  "rounded-lg border border-dashed p-4 text-center",
                )}
              >
                No documents selected. Please select documents from the table.
              </div>
            ) : (
              filteredItems.map((doc) => {
                const isExpanded = expandedDocs[doc.id];
                const selectedCount = getDocSelectedCount(doc.id);

                return (
                  <div
                    key={doc.id}
                    className={classNames("rounded-lg border shadow-sm")}
                  >
                    <div
                      className={classNames(
                        "flex cursor-pointer items-center justify-between p-3 hover:bg-gray-50",
                      )}
                      onClick={() => toggleDocExpansion(doc.id)}
                    >
                      <div
                        className={classNames("flex flex-1 items-center gap-3")}
                      >
                        <button
                          className={classNames(
                            "flex h-6 w-6 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-500 hover:bg-gray-100",
                            "transition-transform duration-300",
                            isExpanded ? "rotate-180" : "rotate-0",
                          )}
                        >
                          <ChevronDown size={16} />
                        </button>
                        <div className={classNames("flex-1")}>
                          <h3
                            className={classNames(
                              "break-words break-all font-semibold",
                            )}
                          >
                            {doc.document_name}
                          </h3>
                          <p className={classNames("text-sm text-gray-500")}>
                            {selectedCount} of {doc.images.length}{" "}
                            {selectedCount > 1 ? "images " : "image "}
                            selected
                          </p>
                        </div>
                      </div>
                      <Checkbox
                        checked={!!areAllImagesSelected(doc.id)}
                        onChange={() => toggleSelectAllInDoc(doc.id)}
                      />
                    </div>

                    <div
                      className={classNames(
                        "overflow-hidden transition-all duration-300 ease-in-out",
                        isExpanded
                          ? "max-h-[2000px] opacity-100"
                          : "max-h-0 opacity-0",
                      )}
                    >
                      <div className={classNames("border-t bg-gray-50")}>
                        <div className={classNames("p-3 ")}>
                          <div
                            className={classNames(
                              "grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4",
                            )}
                          >
                            {doc.images.map((img) => {
                              const selected = isImageSelected(img.id);
                              return (
                                <div
                                  key={img.id}
                                  className={classNames(
                                    "group relative cursor-pointer rounded-lg border bg-white p-1 shadow-sm",
                                    selected
                                      ? "ring-2 ring-primary"
                                      : "hover:border-gray-300",
                                  )}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleImageSelection(img.id);
                                  }}
                                >
                                  <ToolTip
                                    className={classNames(
                                      "break-words break-all",
                                    )}
                                    label={img.image_name || ""}
                                  >
                                    <div
                                      className={classNames(
                                        "relative h-24 w-full",
                                      )}
                                    >
                                      <Image
                                        src={img.thumbnail_url!}
                                        alt={img.image_name!}
                                        fill
                                        sizes="(max-width: 600px) 100vw, 50vw"
                                        className={classNames(
                                          "rounded object-cover",
                                        )}
                                      />
                                      <div
                                        className={classNames(
                                          "absolute left-1 top-1 z-10",
                                        )}
                                      >
                                        <Checkbox
                                          checked={selected}
                                          onChange={() =>
                                            toggleImageSelection(img.id)
                                          }
                                        />
                                      </div>
                                      <div
                                        className={classNames(
                                          "absolute inset-0 bg-black bg-opacity-0 transition-opacity group-hover:bg-opacity-5",
                                        )}
                                      />
                                    </div>
                                  </ToolTip>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
          <div className={classNames("mt-4 flex justify-end")}>
            <Button
              disabled={isLoading || selectedImages.length < 1}
              variant="default"
              onClick={handleExport}
            >
              {isLoading ? (
                <div className={classNames("flex items-center")}>
                  <svg
                    className={classNames(
                      "-ml-1 mr-2 h-4 w-4 animate-spin text-white",
                    )}
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className={classNames("opacity-25")}
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className={classNames("opacity-75")}
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Exporting...
                </div>
              ) : (
                "Export"
              )}
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default ExportModal;
