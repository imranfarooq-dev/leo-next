import { ListTree } from "@/types/dashboard";

export const findDepthByListId = (
  lists: ListTree[],
  id: number,
  depth: number = 0,
): number | null => {
  for (const list of lists) {
    if (list.id === id) {
      return depth; // Return current depth if ID matches
    }

    // Recursive call to search in the children of the current node
    const childDepth = findDepthByListId(list.children, id, depth + 1);
    if (childDepth !== null) {
      return childDepth; // Return the depth if ID is found in children
    }
  }
  return null; // Return null if the ID is not found in the list or its children
};

export const findListItemById = (
  items: ListTree[],
  targetId: number,
): ListTree | null => {
  const traverse = (item: ListTree): ListTree | null => {
    if (item.id === targetId) {
      return item;
    }

    for (const child of item.children) {
      const result = traverse(child);
      if (result) {
        return result;
      }
    }

    return null;
  };

  for (const item of items) {
    const result = traverse(item);
    if (result) {
      return result;
    }
  }

  return null;
};

const updateListTree = (
  items: ListTree[],
  id: number,
  updateFn: (item: ListTree) => ListTree,
): ListTree[] => {
  return items.map((item) => {
    if (item.id === id) {
      return updateFn(item);
    } else if (item.children.length > 0) {
      return {
        ...item,
        children: updateListTree(item.children, id, updateFn),
      };
    }
    return item;
  });
};

export const handleListUpdate = (
  lists: ListTree[],
  id: number,
  updateAction: "add" | "rename",
  payload: ListTree | string,
): ListTree[] => {
  switch (updateAction) {
    case "add":
      return updateListTree(lists, id, (parentItem) => ({
        ...parentItem,
        children: [...parentItem.children, payload as ListTree],
      }));
    case "rename":
      return updateListTree(lists, id, (item) => ({
        ...item,
        title: payload as string,
      }));
    default:
      return lists;
  }
};

export const findAndDeleteList = (
  lists: ListTree[],
  id: number,
): ListTree[] => {
  return lists
    .filter((list) => list.id !== id)
    .map((list) => ({
      ...list,
      children: findAndDeleteList(list.children, id),
    }));
};
