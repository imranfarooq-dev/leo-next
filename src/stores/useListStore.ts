import { create } from "zustand";
import { ListTree } from "@/types/dashboard";

interface ListState {
  lists: ListTree[];
  selectedList: ListTree | null;
  setLists: (lists: ListTree[]) => void;
  addList: (list: ListTree, parentId?: string) => void;
  deleteList: (id: string) => void;
  updateListOrder: (lists: ListTree[]) => void;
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
    set((state) => ({
      lists: state.lists.filter((list) => {
        const shouldKeep = list.id !== id;
        if (shouldKeep && list.children.length) {
          list.children = list.children.filter((child) => child.id !== id);
        }
        return shouldKeep;
      }),
    })),

  // TODO: Update to use list order from BE
  updateListOrder: (newLists) => set({ lists: newLists }),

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
