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
import { useTableContext } from "@/contexts/useTableContext";
import { DocumentAction, TableAction } from "@/contexts/actions";
import { fetchDocuments } from "@/services/document-service";
import { fetchDocumentByList } from "@/services/lists-documents-service";
import { DocumentsLoader } from "@/components/dashboard/loader";
import { useListStore } from "@/stores/useListStore";
import { useDocumentStore } from "@/stores/useDocumentStore";

export const DashboardView: FunctionComponent<PropsWithChildren> = () => {
  const { getToken } = useAuth();
  const [isLoading, setLoading] = useState<boolean>(false);

  const { documentSummaries, setDocumentSummaries } = useDocumentStore();

  const {
    state: { pagination },
    dispatch: tableDispatch,
  } = useTableContext();
  const { selectedList } = useListStore();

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
              selectedList.id,
              {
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
          setDocumentSummaries(response.documents);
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
      getToken,
      pagination.pageIndex,
      pagination.pageSize,
      selectedList,
      tableDispatch,
      setDocumentSummaries,
    ],
  );

  useEffect(() => {
    // Skip if it's initial mount and fetchOnMount is false
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    const abortController = new AbortController();
    getDocuments(abortController.signal);

    return () => {
      abortController.abort();
    };
  }, [getDocuments]);
  return (
    <div
      className={classNames(
        "flex h-[calc(100vh-95px)] flex-col items-center justify-center overflow-hidden",
      )}
    >
      {isLoading && <DocumentsLoader />}
      {!!documentSummaries.length && !isLoading && <DocumentTableSection />}
      {!documentSummaries.length && !isLoading && <NoDocument />}
    </div>
  );
};
