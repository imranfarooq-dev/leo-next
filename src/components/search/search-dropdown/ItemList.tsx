import { FunctionComponent, PropsWithChildren, useCallback } from "react";
import classNames from "classnames";
import Image from "next/image";
import {
  SearchDocumentAndList,
  SearchDocumentAndListTypeEnum,
} from "@/types/dashboard/search";
import BulletList from "@/assets/icon/bullet-list.svg";
import File from "@/assets/icon/file.svg";
import { ROUTES } from "@/shared/routes";
import { findListItemById } from "@/shared/utils/listTreeHelper";
import { useRouter } from "next/router";
import { useListStore } from "@/stores/useListStore";
import { useSearchStore } from "@/stores/useSearchStore";

type Props = {
  item: SearchDocumentAndList;
};

export const ItemList: FunctionComponent<PropsWithChildren<Props>> = ({
  item,
}) => {
  const router = useRouter();
  const { lists, setSelectedList } = useListStore();
  const { searchValue, resetSearch } = useSearchStore();

  const handleClick = useCallback(
    async (item: SearchDocumentAndList) => {
      switch (item.type) {
        case SearchDocumentAndListTypeEnum.Document:
          await router.push(`${ROUTES.document}/${item.id}`);
          break;
        case SearchDocumentAndListTypeEnum.List:
          if (router.pathname !== ROUTES.dashboard) {
            await router.push(ROUTES.dashboard);
          }
          const listTree = findListItemById(lists, item.id);
          if (listTree) {
            setSelectedList(listTree);
          } else {
            console.warn(`List with id ${item.id} not found`);
          }
          break;
        default:
          console.warn(`Unknown item type: ${item.type}`);
      }

      resetSearch();
    },
    [lists, router, setSelectedList, resetSearch],
  );

  const escapeRegExp = useCallback((string: string) => {
    return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }, []);

  const highlightMatch = useCallback(
    (text: string, search: string) => {
      if (!search) return text;
      const escapedSearch = escapeRegExp(search);
      const parts = text?.split(new RegExp(`(${escapedSearch})`, "gi"));
      return (
        <>
          {parts?.map((part, index) =>
            part.toLowerCase() === search.toLowerCase() ? (
              <strong key={index}>{part}</strong>
            ) : (
              part
            ),
          )}
        </>
      );
    },
    [escapeRegExp],
  );

  return (
    <div
      onClick={() => handleClick(item)}
      key={item.id}
      className={classNames(
        "flex cursor-pointer items-center gap-1 rounded-lg p-2 transition hover:bg-light-foreground",
      )}
    >
      <Image
        src={
          item.type === SearchDocumentAndListTypeEnum.List ? BulletList : File
        }
        alt={"list-icon"}
        width={20}
        height={20}
        unoptimized={true}
      />
      <p>{highlightMatch(item.name, searchValue)}</p>
    </div>
  );
};
