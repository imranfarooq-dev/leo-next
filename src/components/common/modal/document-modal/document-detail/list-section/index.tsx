import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import {
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { ListTree } from "@/types/dashboard";
import { ListChip } from "@/components/common/metadata-section/document-metadata-section/list-section/ListChip";
import { useDocumentContext } from "@/contexts/useDocumentContext";
import classNames from "classnames";
import { DropdownListItem } from "@/components/common/metadata-section/document-metadata-section/list-section/DropdownListItem";
import Image from "next/image";
import ChevronDown from "@/assets/icon/black-chevron-down.svg";
import { DocumentAction } from "@/contexts/actions";
import { useListStore } from "@/stores/useListStore";

type Props = {};

export const ListSection: FunctionComponent<PropsWithChildren<Props>> = () => {
  const [openListDropdown, setOpenListDropdown] = useState<boolean>(false);
  const [selectedList, setSelectedList] = useState<{
    [key: string]: { checked: boolean; list: ListTree };
  }>({});

  const { lists, selectedList: listSectionSelectedList } = useListStore();

  const {
    state: { addDocument },
    dispatch,
  } = useDocumentContext();

  const selectedItems = useMemo(
    () =>
      Object.values(selectedList)
        .filter((item) => item.checked)
        .map((item) => item.list),
    [selectedList],
  );

  const handleRemoveSelectedList = useCallback(
    (id: string) => {
      let newSelected: {
        [key: string]: { checked: boolean; list: ListTree };
      } = { ...selectedList };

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

      setSelectedList(newSelected);

      const selectedLists = Object.values(newSelected)
        .filter((item) => item.checked)
        .map((listTree) => listTree.list.id);

      dispatch({
        type: DocumentAction.SetAddDocument,
        payload: { ...addDocument, selectedLists },
      });
    },
    [selectedList, addDocument, dispatch, lists],
  );

  const handleUpdateSelection = useCallback(
    (values: { [key: string]: { checked: boolean; list: ListTree } }) => {
      setSelectedList(values);
      const selectedLists = Object.values(values)
        .filter((item) => item.checked)
        .map((listTree) => listTree.list.id);

      dispatch({
        type: DocumentAction.SetAddDocument,
        payload: { ...addDocument, selectedLists },
      });
    },
    [addDocument, dispatch],
  );

  useEffect(() => {
    if (!listSectionSelectedList) return;
    const selectedList = {
      [listSectionSelectedList.id]: {
        checked: true,
        list: listSectionSelectedList,
      },
    };
    setSelectedList(selectedList);
    dispatch({
      type: DocumentAction.SetAddDocument,
      payload: { ...addDocument, selectedLists: [listSectionSelectedList.id] },
    });
    // EsLint is ignored as we don't want to add addDocument to the dependency array to avoid re-rendering
  }, [dispatch, listSectionSelectedList]); // eslint-disable-line

  return (
    <div className={classNames("flex w-full rounded-md border p-2")}>
      <div
        className={classNames(
          "flex max-h-24 flex-1 flex-wrap gap-2 overflow-y-auto",
        )}
      >
        {!!selectedItems.length &&
          selectedItems?.map((list) => (
            <ListChip
              key={list.id}
              label={list.list_name}
              handleDelete={() => {
                handleRemoveSelectedList(list.id);
              }}
            />
          ))}
        {!selectedItems.length && (
          <p
            className={classNames(
              "cursor-default px-2.5 py-0.5 text-sm font-normal text-muted-secondary",
            )}
          >
            Select list
          </p>
        )}
      </div>
      <DropdownMenu.Root onOpenChange={setOpenListDropdown}>
        <DropdownMenu.Trigger asChild>
          <Image
            src={ChevronDown}
            alt={"chevron-down-icon"}
            width={20}
            height={20}
            className={classNames(
              "cursor-pointer self-end transition-transform duration-200",
              {
                "rotate-180": openListDropdown,
              },
            )}
            unoptimized={true}
          />
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            align={"end"}
            className="z-10 max-h-52 min-w-96 overflow-y-auto rounded-lg border bg-white p-1 shadow-2xl focus:outline-none"
            sideOffset={10}
          >
            <ul className={classNames("space-y-1 overflow-y-auto")}>
              {lists.map((list) => (
                <DropdownListItem
                  key={list.id}
                  item={list}
                  selectedList={selectedList}
                  setSelectedList={handleUpdateSelection}
                />
              ))}
            </ul>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    </div>
  );
};
