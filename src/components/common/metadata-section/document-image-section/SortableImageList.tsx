import React, {
  FunctionComponent,
  MouseEvent,
  PropsWithChildren,
  useCallback,
  useEffect,
  useState,
} from "react";
import classNames from "classnames";
import { DocumentImageList } from "@/components/common/metadata-section/document-image-section/DocumentImageList";
import { useDocumentContext } from "@/contexts/useDocumentContext";
import {
  closestCenter,
  DndContext,
  DragEndEvent,
  DragStartEvent,
  PointerSensor,
  UniqueIdentifier,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Image, Document } from "@/types/dashboard";
import { DocumentAction } from "@/contexts/actions";
import { updateImageOrder } from "@/services/image-service";
import { useAuth } from "@clerk/nextjs";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import { ImageSummary } from "@/types/dashboard/image";

type Props = {
  isDocument: boolean;
  openConfirmationModal: (
    event: MouseEvent<HTMLButtonElement | HTMLDivElement>,
    id: string,
  ) => void;
  closeConfirmationModal: () => void;
};

export const SortableImageList: FunctionComponent<PropsWithChildren<Props>> = ({
  isDocument,
  openConfirmationModal,
  closeConfirmationModal,
}) => {
  const {
    state: { documents, showDocumentMetadata },
    dispatch,
  } = useDocumentContext();
  const { getToken } = useAuth();

  const [currentItems, setCurrentItems] = useState<ImageSummary[]>(
    showDocumentMetadata?.images ?? [],
  );
  const [draggingItemId, setDraggingItemId] = useState<UniqueIdentifier | null>(
    null,
  );

  const sensors = useSensors(useSensor(PointerSensor));

  const handleDragStart = useCallback((event: DragStartEvent) => {
    setDraggingItemId(event.active.id);
  }, []);

  const handleDragEnd = useCallback(
    async (event: DragEndEvent) => {
      const { active, over } = event;

      if (!over || active.id === over.id) {
        setDraggingItemId(null);
        return;
      }

      const oldIndex = currentItems.findIndex((item) => item.id === active.id);
      const newIndex = currentItems.findIndex((item) => item.id === over.id);

      const newItems = arrayMove(currentItems, oldIndex, newIndex);
      setCurrentItems(newItems);

      try {
        const token = await getToken();
        if (!token) return;

        const response = await updateImageOrder(token, {
          oldIndex,
          newIndex,
          documentId: currentItems[0].document_id,
        });

        if (!response && !showDocumentMetadata) return;

        const updatedDocument: Document = {
          ...showDocumentMetadata!,
          images: newItems,
        };

        const updatedDocuments: Document[] = documents.map((document) =>
          document.id === updatedDocument.id ? updatedDocument : document,
        );

        dispatch({
          type: DocumentAction.SetDocument,
          payload: updatedDocuments,
        });
      } catch (error) {
        setCurrentItems(showDocumentMetadata?.images ?? []);
        dispatch({
          type: DocumentAction.SetShowDocumentMetadata,
          payload: showDocumentMetadata,
        });
        dispatch({
          type: DocumentAction.SetDocument,
          payload: documents,
        });
      } finally {
        setDraggingItemId(null);
      }
    },
    [currentItems, dispatch, documents, getToken, showDocumentMetadata],
  );

  useEffect(() => {
    if (!showDocumentMetadata) return;

    setCurrentItems(showDocumentMetadata.images);
  }, [showDocumentMetadata]);

  return (
    <div
      className={classNames("flex flex-grow flex-col gap-1 overflow-y-auto")}
    >
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
        onDragStart={handleDragStart}
        modifiers={[restrictToVerticalAxis]}
      >
        <SortableContext
          items={currentItems.map((item) => item.id)}
          strategy={verticalListSortingStrategy}
        >
          {currentItems.map((image) => (
            <DocumentImageList
              key={image.id}
              image={image as Image}
              draggingItemId={draggingItemId}
              openConfirmationModal={openConfirmationModal}
              closeConfirmationModal={closeConfirmationModal}
              isDocument={isDocument}
            />
          ))}
        </SortableContext>
      </DndContext>
    </div>
  );
};
