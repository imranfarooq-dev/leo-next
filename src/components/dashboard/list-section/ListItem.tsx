import {
  FunctionComponent,
  MouseEvent,
  PropsWithChildren,
  useCallback,
  useMemo,
  useRef,
  useState,
} from "react";
import { useListContext } from "@/contexts/useListContext";
import classNames from "classnames";
import Image from "next/image";
import ChevronDown from "@/assets/icon/chevron-down.svg";
import BulletListIcon from "@/assets/icon/bullet-list.svg";
import DragHandle from "@/assets/icon/move.svg";
import { ListItemDropDown } from "./ListItemDropDown";
import { ListTree } from "@/types/dashboard";
import { findDepthByListId } from "@/shared/utils/listTreeHelper";
import { ListAction, TableAction } from "@/contexts/actions";
import { useLocalStorage } from "usehooks-ts";
import { LocalStorageKey } from "@/shared/constants";
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  DndContext,
  closestCenter,
  DragEndEvent,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { useDimension } from "@/hooks/useDimension";
import { useTableContext } from "@/contexts/useTableContext";
import { useAuth } from "@clerk/nextjs";
import { updateListOrder } from "@/services/list-service";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";

type Props = {
  item: ListTree;
  draggingItemId: number | null;
};

export const ListItem: FunctionComponent<PropsWithChildren<Props>> = ({
  item,
  draggingItemId,
}) => {
  const [expandedLists, setExpandedLists] = useLocalStorage<number[]>(
    LocalStorageKey.ExpandedList,
    [],
  );
  const [childDraggingId, setChildDraggingId] = useState<number | null>(null);
  const divRef = useRef<HTMLDivElement | null>(null);
  const dimensions = useDimension(divRef);
  const { getToken } = useAuth();

  const {
    state: { lists, selectedList },
    dispatch,
  } = useListContext();
  const { dispatch: tableDispatch } = useTableContext();

  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({
      id: item.id,
    });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
  );

  const isListOpen = useMemo(
    () => expandedLists.includes(item.id),
    [expandedLists, item.id],
  );

  const isParentList = useMemo(
    () => findDepthByListId(lists, item.id) === 0,
    [item.id, lists],
  );
  const childrenExist = useMemo(
    () => !!item?.children?.length,
    [item.children],
  );

  const isListSelected = useMemo(
    () => selectedList?.id === item.id,
    [item.id, selectedList?.id],
  );
  const updateListsRecursively = useCallback(
    (
      lists: ListTree[],
      targetId: number,
      updatedChildren: ListTree[],
    ): ListTree[] => {
      return lists.map((list) => {
        if (list.id === targetId) {
          return { ...list, children: updatedChildren };
        }
        if (list.children?.length) {
          return {
            ...list,
            children: updateListsRecursively(
              list.children,
              targetId,
              updatedChildren,
            ),
          };
        }
        return list;
      });
    },
    [],
  );

  const handleListClick = useCallback(() => {
    dispatch({ type: ListAction.SetSelectedList, payload: item });
    tableDispatch({ type: TableAction.ResetTable });
  }, [dispatch, item, tableDispatch]);

  const toggleOpenList = useCallback(
    (event: MouseEvent<HTMLImageElement>) => {
      event.stopPropagation();
      setExpandedLists((prev) => {
        if (prev.includes(item.id)) {
          return prev.filter((id) => id !== item.id);
        }
        return [...prev, item.id];
      });
    },
    [item.id, setExpandedLists],
  );

  const handleChildDragStart = useCallback((event: DragStartEvent) => {
    setChildDraggingId(Number(event.active.id));
  }, []);

  const handleChildDragEnd = useCallback(
    async (event: DragEndEvent) => {
      const { active, over } = event;
      const token = await getToken();

      if (!over || active.id === over.id || !item.children || !token) {
        setChildDraggingId(null);
        return;
      }

      const oldIndex = item.children.findIndex(
        (child) => child.id === Number(active.id),
      );
      const newIndex = item.children.findIndex(
        (child) => child.id === Number(over.id),
      );

      const updatedChildren = arrayMove(item.children, oldIndex, newIndex);

      const updatedLists = updateListsRecursively(
        lists,
        item.id,
        updatedChildren,
      );

      dispatch({
        type: ListAction.SetLists,
        payload: updatedLists,
      });

      await updateListOrder(
        {
          old_index: oldIndex,
          new_index: newIndex,
          list_id: active.id as number,
        },
        token,
      );

      setChildDraggingId(null);
    },
    [getToken, item.children, item.id, updateListsRecursively, lists, dispatch],
  );

  const renderNestedLists = useCallback(
    (children: ListTree[]) => {
      return (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleChildDragEnd}
          onDragStart={handleChildDragStart}
          modifiers={[restrictToVerticalAxis]}
        >
          <SortableContext
            items={children.map((child) => child.id)}
            strategy={verticalListSortingStrategy}
          >
            <ul
              className={classNames("border-l border-light-tertiary pl-4", {
                "border-none": isParentList,
              })}
            >
              {children.map((child) => (
                <ListItem
                  key={child.id}
                  item={child}
                  draggingItemId={childDraggingId}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      );
    },
    [
      sensors,
      handleChildDragEnd,
      handleChildDragStart,
      isParentList,
      childDraggingId,
    ],
  );

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={classNames({
        "opacity-50": draggingItemId === item.id,
      })}
    >
      <div
        ref={divRef}
        onClick={handleListClick}
        className={classNames(
          "group line-clamp-1 flex cursor-pointer items-center gap-1 p-2 text-sm font-normal text-muted-secondary",
          "border-l border-light-tertiary",
          {
            "font-semibold": isParentList,
            "border-none": isParentList && !isListSelected,
            "!border-l-2 border-primary bg-light-foreground": isListSelected,
          },
        )}
      >
        <div
          {...attributes}
          {...listeners}
          className={classNames(
            "cursor-grab opacity-0 active:cursor-grabbing group-hover:opacity-100",
          )}
        >
          <Image src={DragHandle} alt="drag handle" width={16} height={16} />
        </div>

        {isParentList && (
          <Image
            src={BulletListIcon}
            alt="bullet icon"
            width={20}
            height={20}
          />
        )}
        <p
          style={{
            maxWidth: dimensions?.width
              ? `${dimensions.width - (isParentList ? 114 : 90)}px`
              : "100px",
          }}
          className={classNames("flex-1 truncate")}
        >
          {item.title}
        </p>
        <div className={classNames("flex justify-end")}>
          <ListItemDropDown listId={item.id} />

          {childrenExist && (
            <Image
              src={ChevronDown}
              alt="chevron-down"
              width={20}
              height={20}
              className={classNames("transition-transform duration-200", {
                "rotate-180": isListOpen,
              })}
              onClick={toggleOpenList}
            />
          )}
        </div>
      </div>

      {isListOpen &&
        childrenExist &&
        item.children &&
        renderNestedLists(item.children)}
    </li>
  );
};
