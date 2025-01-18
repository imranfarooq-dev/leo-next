import { EditorMode } from "@/shared/constants";
import {
  createContext,
  Dispatch,
  FunctionComponent,
  PropsWithChildren,
  useContext,
  useReducer,
} from "react";
import { EditorAction } from "@/contexts/actions";

type EditorState = {
  editorMode: EditorMode;
};

type EditorContextValue = {
  state: EditorState;
  dispatch: Dispatch<Action>;
};

type Action = { type: EditorAction.SetEditorMode; payload: EditorMode };

const defaultValue: EditorState = {
  editorMode: EditorMode.Transcript,
};

export const EditorContext = createContext<EditorContextValue>({
  state: defaultValue,
  dispatch: () => null,
});

export const EditorReducer = (
  state: EditorState,
  action: Action,
): EditorState => {
  switch (action.type) {
    case EditorAction.SetEditorMode:
      return { ...state, editorMode: action.payload };
    default:
      return state;
  }
};

export const EditorProvider: FunctionComponent<PropsWithChildren> = ({
  children,
}) => {
  const [state, dispatch] = useReducer(EditorReducer, defaultValue);
  return (
    <EditorContext.Provider value={{ state, dispatch }}>
      {children}
    </EditorContext.Provider>
  );
};

export const useEditorContext = () => {
  const safeContext = useContext(EditorContext);
  if (!safeContext) {
    throw new Error("useEditorContext must be used within a EditorProvider");
  }

  return safeContext;
};
