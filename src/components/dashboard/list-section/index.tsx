import classNames from "classnames";
import {
  useEffect,
  useState,
  FunctionComponent,
  PropsWithChildren,
  useCallback,
} from "react";
import { useListContext } from "@/contexts/useListContext";
import Image from "next/image";
import AddIcon from "@/assets/icon/add.svg";
import { ListItem } from "@/components/dashboard/list-section/ListItem";
import { ListAction } from "@/contexts/actions";
import { Button } from "@/components/ui/Button";
import { ListTree } from "@/types/dashboard";
import { AddListModal } from "@/components/dashboard/list-section/modals/AddListModal";
import { fetchLists, updateListOrder } from "@/services/list-service";
import { useAuth } from "@clerk/nextjs";
import {
  DndContext,
  closestCenter,
  DragEndEvent,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";

type Props = {};

export const ListSection: FunctionComponent<PropsWithChildren<Props>> = () => {
  const {
    state: { lists },
    dispatch,
  } = useListContext();
  const [isModalOpen, setModalOpen] = useState<boolean>(false);
  const { getToken } = useAuth();
  const [draggingItemId, setDraggingItemId] = useState<number | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
  );

  const toggleAddListModal = useCallback(() => {
    setModalOpen((prev) => !prev);
  }, []);

  const handleDragStart = useCallback((event: DragStartEvent) => {
    setDraggingItemId(Number(event.active.id));
  }, []);

  const handleDragEnd = useCallback(
    async (event: DragEndEvent) => {
      const { active, over } = event;
      const token = await getToken();

      if (!over || active.id === over.id || !token) {
        setDraggingItemId(null);
        return;
      }

      const oldIndex = lists.findIndex((item) => item.id === Number(active.id));
      const newIndex = lists.findIndex((item) => item.id === Number(over.id));

      const newLists = arrayMove(lists, oldIndex, newIndex);

      dispatch({
        type: ListAction.SetLists,
        payload: newLists,
      });

      await updateListOrder(
        {
          old_index: oldIndex,
          new_index: newIndex,
          list_id: active.id as number,
        },
        token,
      );

      setDraggingItemId(null);
    },
    [getToken, lists, dispatch],
  );

  const fetchUserList = useCallback(
    async (signal: AbortSignal) => {
      try {
        const token = await getToken();
        if (!token) return;

        const response = await fetchLists(token, signal);

        if (!response) return;

        dispatch({
          type: ListAction.SetLists,
          payload: response,
        });
      } catch (error) {
        console.error(error);
      }
    },
    [dispatch, getToken],
  );

  useEffect(() => {
    const abortController = new AbortController();
    fetchUserList(abortController.signal);

    return () => abortController.abort();
  }, [fetchUserList]);

  return (
    <aside className={classNames("flex flex-1 flex-col gap-2 overflow-hidden")}>
      <div
        className={classNames("flex items-center justify-between px-1 py-1.5")}
      >
        <p className={classNames(" text-sm text-muted")}>Lists</p>
        <Button
          variant={"icon"}
          onClick={toggleAddListModal}
          className={classNames("hover:bg-light-foreground")}
        >
          <Image src={AddIcon} alt="add-icon" width={20} height={20} />
        </Button>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
        onDragStart={handleDragStart}
        modifiers={[restrictToVerticalAxis]}
      >
        <SortableContext
          items={lists.map((item) => item.id)}
          strategy={verticalListSortingStrategy}
        >
          <ul className={classNames("space-y-1 overflow-y-auto")}>
            {lists.map((list: ListTree) => (
              <ListItem
                key={list.id}
                item={list}
                draggingItemId={draggingItemId}
              />
            ))}
          </ul>
        </SortableContext>
      </DndContext>

      <AddListModal isOpen={isModalOpen} onClose={toggleAddListModal} />
    </aside>
  );
};
