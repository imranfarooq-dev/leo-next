import {
  FunctionComponent,
  PropsWithChildren,
  useEffect,
  useState,
  useRef,
} from "react";
import classNames from "classnames";
import { NoDocument } from "@/components/dashboard/NoDocument";
import { DocumentTableSection } from "@/components/dashboard/document-table-section";
import { fetchDocuments } from "@/services/document-service";
import { fetchDocumentByList } from "@/services/lists-documents-service";
import { DocumentsLoader } from "@/components/dashboard/loader";
import { useListStore } from "@/stores/useListStore";
import { useDocumentStore } from "@/stores/useDocumentStore";
import { useTableStore } from "@/stores/useTableStore";
import { useTranscriptionPolling } from "@/hooks/useTranscriptionPolling";

export const DashboardView: FunctionComponent<PropsWithChildren> = () => {
  const [isLoading, setLoading] = useState<boolean>(true);
  const [initialLoadComplete, setInitialLoadComplete] =
    useState<boolean>(false);
  const documentSummaries = useDocumentStore(
    (state) => state.documentSummaries,
  );
  const setDocumentSummaries = useDocumentStore(
    (state) => state.setDocumentSummaries,
  );
  const { pagination, setDocumentCount } = useTableStore();
  const { selectedList } = useListStore();
  const abortControllerRef = useRef<AbortController | null>(null);

  // Add transcription polling with a longer interval to reduce API calls
  useTranscriptionPolling(10000);

  // Track previous values to detect changes
  const prevDepsRef = useRef({
    pageIndex: pagination.pageIndex,
    pageSize: pagination.pageSize,
    selectedListId: selectedList?.id,
  });

  useEffect(() => {
    // Update previous values
    prevDepsRef.current = {
      pageIndex: pagination.pageIndex,
      pageSize: pagination.pageSize,
      selectedListId: selectedList?.id,
    };

    const fetchData = async () => {
      // Clean up previous request if it exists
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      setLoading(true);
      abortControllerRef.current = new AbortController();
      const { signal } = abortControllerRef.current;

      try {
        const response = selectedList
          ? await fetchDocumentByList(
              selectedList.id,
              {
                page: pagination.pageIndex,
                limit: pagination.pageSize,
              },
              signal,
            )
          : await fetchDocuments(
              {
                page: pagination.pageIndex,
                limit: pagination.pageSize,
              },
              signal,
            );

        if (!signal.aborted) {
          setDocumentSummaries(response.documents);
          setDocumentCount(response.totalDocuments);
        }
      } catch (error) {
        if (!signal.aborted) {
          console.error("Fetch error:", error);
        }
      } finally {
        if (!signal.aborted) {
          setLoading(false);
          setInitialLoadComplete(true);
        }
      }
    };

    fetchData();

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [
    pagination.pageIndex,
    pagination.pageSize,
    selectedList,
    setDocumentSummaries,
    setDocumentCount,
  ]);

  return (
    <div
      className={classNames(
        "flex h-[calc(100vh-95px)] flex-col items-center justify-center overflow-hidden",
      )}
    >
      {isLoading ? (
        <DocumentsLoader />
      ) : (
        <>
          {!!documentSummaries.length && <DocumentTableSection />}
          {!documentSummaries.length && initialLoadComplete && <NoDocument />}
        </>
      )}
    </div>
  );
};
