import {
  createContext,
  Dispatch,
  FunctionComponent,
  PropsWithChildren,
  useContext,
  useReducer,
} from "react";
import { ListAction } from "@/contexts/actions";
import { ListTree } from "@/types/dashboard";

type ListState = {
  lists: ListTree[];
  selectedList: ListTree | null;
};

type Action =
  | { type: ListAction.SetLists; payload: ListTree[] }
  | { type: ListAction.SetSelectedList; payload: ListTree | null };

const defaultState: ListState = {
  lists: [],
  selectedList: null,
};

export const ListContext = createContext<{
  state: ListState;
  dispatch: Dispatch<Action>;
}>({
  state: defaultState,
  dispatch: () => null,
});

const ListReducer = (state: ListState, action: Action): ListState => {
  switch (action.type) {
    case ListAction.SetLists:
      return { ...state, lists: action.payload };
    case ListAction.SetSelectedList:
      return { ...state, selectedList: action.payload };
    default:
      return state;
  }
};

export const ListProvider: FunctionComponent<PropsWithChildren> = ({
  children,
}) => {
  const [state, dispatch] = useReducer(ListReducer, defaultState);
  return (
    <ListContext.Provider value={{ state, dispatch }}>
      {children}
    </ListContext.Provider>
  );
};

export const useListContext = () => {
  return useContext(ListContext);
};
