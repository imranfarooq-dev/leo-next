import { create } from "zustand";
import { EditorMode } from "@/shared/constants";

interface EditorState {
  editorMode: EditorMode;
  setEditorMode: (editorMode: EditorMode) => void;
}

export const useEditorStore = create<EditorState>((set) => ({
  editorMode: EditorMode.Transcript,
  setEditorMode: (editorMode: EditorMode) => set({ editorMode }),
}));
