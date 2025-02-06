import {
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import classNames from "classnames";
import { useDocumentContext } from "@/contexts/useDocumentContext";
import { useAuth } from "@clerk/nextjs";
import {
  fetchDocumentLists,
  updateDocumentLists,
} from "@/services/lists-documents-service";
import { List, ListTree } from "@/types/dashboard";
import { ListChip } from "@/components/common/metadata-section/document-metadata-section/list-section/ListChip";
import { ListPlaceholder } from "@/components/common/metadata-section/document-metadata-section/list-section/ListPlaceholder";
import ChevronDown from "@/assets/icon/chevron-down.svg";
import Image from "next/image";
import { DropdownListItem } from "@/components/common/metadata-section/document-metadata-section/list-section/DropdownListItem";
import { useListStore } from "@/stores/useListStore";

type Props = {};

export const ListSection: FunctionComponent<PropsWithChildren<Props>> = () => {
  const [isLoading, setLoading] = useState<boolean>(false);
  const [openListDropdown, setOpenListDropdown] = useState<boolean>(false);
  const [documentLists, setDocumentLists] = useState<string[]>([]);
  const [isEditState, setEditState] = useState<boolean>(false);
  const [selectedList, setSelectedList] = useState<{
    [key: string]: { checked: boolean; list: ListTree };
  }>({});

  const {
    state: { showDocumentMetadata },
  } = useDocumentContext();
  const { lists } = useListStore();
  const { getToken } = useAuth();

  const divRef = useRef<HTMLDivElement>(null);
  const previousListRef = useRef<string>();

  const selectedItems = useMemo(
    () =>
      Object.values(selectedList)
        .filter((item) => item.checked)
        .map((item) => item.list),
    [selectedList],
  );

  const handleFetchDocumentLists = useCallback(
    async (document_id: string, signal: AbortSignal) => {
      if (document_id === previousListRef.current) return;

      try {
        setLoading(true);
        const token = await getToken();
        if (!token) return;

        const lists: List[] = await fetchDocumentLists(
          { document_id },
          token,
          signal,
        );

        if (!lists) return;

        setDocumentLists(lists.map((list) => list.id));

        const tempSelectedList: {
          [key: string]: { checked: boolean; list: ListTree };
        } = {};

        lists.map((list: List) => {
          tempSelectedList[list.id] = {
            checked: true,
            list: { id: list.id, list_name: list.list_name, children: [] },
          };
        });

        setSelectedList(tempSelectedList);
      } catch (error) {
        console.error(error);
      } finally {
        previousListRef.current = document_id;
        setLoading(false);
      }
    },
    [getToken],
  );

  const handleUpdate = useCallback(async () => {
    try {
      setEditState(false);

      const token = await getToken();
      if (!token || !showDocumentMetadata) return;

      const selectedListIds = new Set(
        Object.values(selectedList)
          .filter((item) => item.checked)
          .map((item) => item.list.id),
      );

      const documentListIds = new Set(documentLists);

      const addListIds = Array.from(selectedListIds).filter(
        (id) => !documentListIds.has(id),
      );
      const removeListIds = documentLists.filter(
        (id) => !selectedListIds.has(id),
      );

      if (!addListIds.length && !removeListIds.length) return;

      const response = await updateDocumentLists(
        {
          document_id: showDocumentMetadata.id,
          add_list_ids: addListIds,
          remove_list_ids: removeListIds,
        },
        token,
      );

      if (!response) return;

      setDocumentLists((prevDocumentLists) => {
        const documentSet = new Set(prevDocumentLists);

        // Process documentAdded
        response.documentAdded.forEach((item) => {
          if (item.created) {
            documentSet.add(item.list_id);
          }
        });

        // Process documentRemoved
        response.documentRemoved.forEach((item) => {
          if (item.deleted) {
            documentSet.delete(item.list_id);
          }
        });

        return Array.from(documentSet);
      });
    } catch (error) {
      console.error(error);
    }
  }, [documentLists, getToken, selectedList, showDocumentMetadata]);

  const handleRemoveSelectedList = useCallback(
    (id: string) => {
      setSelectedList((prevSelected) => {
        const newSelected = { ...prevSelected };

        const updateItem = (items: ListTree[]): boolean => {
          for (const item of items) {
            if (item.id === id) {
              if (id in newSelected) {
                newSelected[id] = { ...newSelected[id], checked: false };
              }
              return true;
            }
            if (updateItem(item.children)) {
              return true;
            }
          }
          return false;
        };

        updateItem(lists);
        return newSelected;
      });
    },
    [lists],
  );

  useEffect(() => {
    if (!showDocumentMetadata) return;
    const abortController = new AbortController();
    handleFetchDocumentLists(showDocumentMetadata.id, abortController.signal);

    return () => abortController.abort();
  }, [handleFetchDocumentLists, showDocumentMetadata]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        divRef.current &&
        !divRef.current.contains(event.target as Node) &&
        !openListDropdown
      ) {
        handleUpdate();
      }
    }

    if (isEditState) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [handleUpdate, isEditState, openListDropdown]);
  return (
    <div className={classNames("flex flex-row gap-3 py-1")}>
      <p
        className={classNames(
          "min-h-7.5 min-w-30 text-sm font-normal text-muted",
        )}
      >
        Lists
      </p>
      {isLoading && (
        <p className={classNames("px-3 py-1 text-sm text-muted-secondary")}>
          Loading Lists ...
        </p>
      )}
      {!isLoading && !isEditState && (
        <ListPlaceholder
          lists={selectedItems}
          maxVisibleLists={2}
          handleClick={() => setEditState(true)}
        />
      )}

      {!isLoading && isEditState && (
        <div
          ref={divRef}
          className={classNames(
            "flex flex-1 flex-col gap-2 rounded-lg border p-1",
          )}
        >
          {!!selectedItems?.length && (
            <div
              className={classNames(
                "flex max-h-24 flex-wrap gap-2 overflow-y-auto",
              )}
            >
              {selectedItems?.map((list) => (
                <ListChip
                  key={list.id}
                  label={list.list_name}
                  handleDelete={(event) => {
                    event.stopPropagation();
                    handleRemoveSelectedList(list.id);
                  }}
                />
              ))}
            </div>
          )}
          <DropdownMenu.Root onOpenChange={setOpenListDropdown}>
            <DropdownMenu.Trigger asChild>
              <div
                className={classNames(
                  "flex cursor-pointer items-center justify-between",
                )}
              >
                <p className={classNames("text-sm text-muted")}>Select List</p>
                <Image
                  src={ChevronDown}
                  alt={"chevron-down"}
                  width={20}
                  height={20}
                  className={classNames("transition-transform duration-200", {
                    "rotate-180": openListDropdown,
                  })}
                  unoptimized={true}
                />
              </div>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content
                className="z-10 max-h-52 min-w-96 overflow-y-auto rounded-lg border bg-white p-1 shadow-2xl focus:outline-none"
                sideOffset={10}
              >
                <ul className={classNames("space-y-1 overflow-y-auto")}>
                  {lists.map((list) => (
                    <DropdownListItem
                      key={list.id}
                      item={list}
                      selectedList={selectedList}
                      setSelectedList={setSelectedList}
                    />
                  ))}
                </ul>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        </div>
      )}
    </div>
  );
};
