import {
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import classNames from "classnames";
import { useAuth } from "@clerk/nextjs";
import { NoDocument } from "@/components/dashboard/NoDocument";
import { DocumentTableSection } from "@/components/dashboard/document-table-section";
import { useDocumentContext } from "@/contexts/useDocumentContext";
import { useTableContext } from "@/contexts/useTableContext";
import { DocumentAction, TableAction } from "@/contexts/actions";
import { fetchDocuments } from "@/services/document-service";
import { fetchDocumentByList } from "@/services/lists-documents-service";
import { useListContext } from "@/contexts/useListContext";
import { DocumentsLoader } from "@/components/dashboard/loader";

type Props = {
  shouldFetchDocument: boolean;
};

export const DashboardView: FunctionComponent<PropsWithChildren<Props>> = ({
  shouldFetchDocument,
}) => {
  const { getToken } = useAuth();
  const [isLoading, setLoading] = useState<boolean>(false);
  const {
    state: { documents },
    dispatch: documentDispatch,
  } = useDocumentContext();
  const {
    state: { pagination },
    dispatch: tableDispatch,
  } = useTableContext();
  const {
    state: { selectedList },
  } = useListContext();

  const isInitialMount = useRef<boolean>(true);

  const getDocuments = useCallback(
    async (signal: AbortSignal) => {
      setLoading(true);
      try {
        const token = await getToken();
        if (!token) return;

        const response = selectedList
          ? await fetchDocumentByList(
              token,
              {
                list_id: selectedList.id,
                page: pagination.pageIndex,
                limit: pagination.pageSize,
              },
              signal,
            )
          : await fetchDocuments(
              token,
              { page: pagination.pageIndex, limit: pagination.pageSize },
              signal,
            );

        if (response) {
          documentDispatch({
            type: DocumentAction.SetDocument,
            payload: response.documents,
          });
          tableDispatch({
            type: TableAction.SetDocumentCount,
            payload: response.totalDocuments,
          });
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    },
    [
      documentDispatch,
      getToken,
      pagination.pageIndex,
      pagination.pageSize,
      selectedList,
      tableDispatch,
    ],
  );

  useEffect(() => {
    // Skip if it's initial mount and fetchOnMount is false
    if (isInitialMount.current && !shouldFetchDocument) {
      isInitialMount.current = false;
      return;
    }

    const abortController = new AbortController();
    getDocuments(abortController.signal);

    return () => {
      abortController.abort();
    };
  }, [getDocuments, shouldFetchDocument]);
  return (
    <div
      className={classNames(
        "flex h-[calc(100vh-128px)] flex-col items-center justify-center overflow-hidden",
      )}
    >
      {isLoading && <DocumentsLoader />}
      {!!documents.length && !isLoading && <DocumentTableSection />}
      {!documents.length && !isLoading && <NoDocument />}
    </div>
  );
};
