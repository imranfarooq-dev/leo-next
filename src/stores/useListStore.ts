import { create } from "zustand";
import { ListTree } from "@/types/dashboard";

interface ListState {
  lists: ListTree[];
  selectedList: ListTree | null;
  setLists: (lists: ListTree[]) => void;
  addList: (list: ListTree, parentId?: string) => void;
  deleteList: (id: string) => void;
  updateListOrder: (updates: { id: string; order: number }[]) => void;
  renameList: (id: string, newListName: string) => void;
  setSelectedList: (list: ListTree | null) => void;
}

export const useListStore = create<ListState>((set) => ({
  lists: [],
  selectedList: null,

  setLists: (lists) => set({ lists }),

  addList: (newList, parentId) =>
    set((state) => {
      if (!parentId) {
        return { lists: [...state.lists, newList] };
      }

      const updateListTree = (lists: ListTree[]): ListTree[] => {
        return lists.map((list) => {
          if (list.id === parentId) {
            return { ...list, children: [...list.children, newList] };
          }
          if (list.children.length) {
            return { ...list, children: updateListTree(list.children) };
          }
          return list;
        });
      };

      return { lists: updateListTree(state.lists) };
    }),

  deleteList: (id) =>
    set((state) => {
      const filterListTree = (lists: ListTree[]): ListTree[] => {
        return lists
          .filter((list) => list.id !== id)
          .map((list) => ({
            ...list,
            children: filterListTree(list.children),
          }));
      };

      return { lists: filterListTree(state.lists) };
    }),

  updateListOrder: (updates) =>
    set((state) => {
      const updateListTree = (lists: ListTree[]): ListTree[] => {
        if (
          lists.some((list) => updates.some((update) => update.id === list.id))
        ) {
          return [...lists].sort((a, b) => {
            const orderA = updates.find((u) => u.id === a.id)?.order ?? 0;
            const orderB = updates.find((u) => u.id === b.id)?.order ?? 0;
            return orderA - orderB;
          });
        }

        return lists.map((list) => ({
          ...list,
          children: updateListTree(list.children),
        }));
      };

      return { lists: updateListTree(state.lists) };
    }),

  renameList: (id, newListName) =>
    set((state) => {
      const updateListTree = (lists: ListTree[]): ListTree[] => {
        return lists.map((list) => {
          if (list.id === id) {
            return { ...list, list_name: newListName };
          }
          if (list.children.length) {
            return { ...list, children: updateListTree(list.children) };
          }
          return list;
        });
      };

      return { lists: updateListTree(state.lists) };
    }),

  setSelectedList: (list) => set({ selectedList: list }),
}));
