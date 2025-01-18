import { PaginationState } from "@tanstack/react-table";
import {
  createContext,
  Dispatch,
  FunctionComponent,
  PropsWithChildren,
  useContext,
  useReducer,
} from "react";
import { TableAction } from "@/contexts/actions";

type TableState = {
  selectedDocuments: Record<number, boolean>;
  pagination: PaginationState;
  documentCount: number;
};

type TableContextValue = {
  state: TableState;
  dispatch: Dispatch<Action>;
};

type Action =
  | {
      type: TableAction.SetSelectedDocuments;
      payload: Record<number, boolean>;
    }
  | { type: TableAction.SetPagination; payload: PaginationState }
  | { type: TableAction.SetDocumentCount; payload: number }
  | { type: TableAction.ResetTable };

const defaultValue: TableState = {
  selectedDocuments: {},
  pagination: {
    pageIndex: 0,
    pageSize: 10,
  },
  documentCount: 0,
};

export const TableContext = createContext<TableContextValue>({
  state: defaultValue,
  dispatch: () => null,
});

export const TableReducer = (state: TableState, action: Action): TableState => {
  switch (action.type) {
    case TableAction.SetSelectedDocuments:
      return { ...state, selectedDocuments: action.payload };
    case TableAction.SetPagination:
      return { ...state, pagination: action.payload };
    case TableAction.SetDocumentCount:
      return { ...state, documentCount: action.payload };
    case TableAction.ResetTable:
      return defaultValue;
    default:
      return state;
  }
};

export const TableProvider: FunctionComponent<PropsWithChildren> = ({
  children,
}) => {
  const [state, dispatch] = useReducer(TableReducer, defaultValue);

  return (
    <TableContext.Provider value={{ state, dispatch }}>
      {children}
    </TableContext.Provider>
  );
};

export const useTableContext = (): TableContextValue => {
  const safeContext = useContext(TableContext);

  if (!safeContext) {
    throw new Error("useTableContext must be used within a TableProvider");
  }

  return safeContext;
};
