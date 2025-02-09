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
import { Image } from "@/types/dashboard";
import { updateImageOrder } from "@/services/image-service";
import { useAuth } from "@clerk/nextjs";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import { ImageSummary } from "@/types/dashboard/image";
import { useDocumentStore } from "@/stores/useDocumentStore";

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
  const { showDocumentMetadata } = useDocumentStore();
  const { getToken } = useAuth();

  // Don't assume the images are sorted by order
  const [currentItems, setCurrentItems] = useState<ImageSummary[]>(
    showDocumentMetadata?.images.sort((a, b) => a.order - b.order) ?? [],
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
      newItems.forEach((item, index) => {
        item.order = index + 1;
      });

      setCurrentItems(newItems);
      const newImageOrder: { id: string; order: number }[] = newItems.map(
        (item) => ({ id: item.id, order: item.order }),
      );

      try {
        const token = await getToken();
        if (!token) return;

        if (!showDocumentMetadata) return;
        const documentId: string | undefined = showDocumentMetadata?.id;
        if (!documentId) return;

        await updateImageOrder(token, documentId, { updates: newImageOrder });
      } catch (error) {
        setCurrentItems(showDocumentMetadata?.images ?? []);
      } finally {
        setDraggingItemId(null);
      }
    },
    [currentItems, showDocumentMetadata],
  );

  useEffect(() => {
    if (!showDocumentMetadata) return;

    setCurrentItems(showDocumentMetadata.images);
  }, [showDocumentMetadata?.images]);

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
