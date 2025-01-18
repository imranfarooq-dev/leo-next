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
import { ListAction, SearchAction } from "@/contexts/actions";
import { useRouter } from "next/router";
import { useListContext } from "@/contexts/useListContext";
import { useSearchContext } from "@/contexts/useSearchContext";

type Props = {
  item: SearchDocumentAndList;
};

export const ItemList: FunctionComponent<PropsWithChildren<Props>> = ({
  item,
}) => {
  const router = useRouter();
  const {
    state: { lists },
    dispatch,
  } = useListContext();
  const {
    state: { searchValue },
    dispatch: searchDispatch,
  } = useSearchContext();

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
          const listTree = findListItemById(lists, parseInt(item.id));
          if (listTree) {
            dispatch({ type: ListAction.SetSelectedList, payload: listTree });
          } else {
            console.warn(`List with id ${item.id} not found`);
          }
          break;
        default:
          console.warn(`Unknown item type: ${item.type}`);
      }

      searchDispatch({ type: SearchAction.ResetSearch });
    },
    [dispatch, lists, router, searchDispatch],
  );

  const highlightMatch = useCallback((text: string, search: string) => {
    if (!search) return text;
    const parts = text?.split(new RegExp(`(${search})`, "gi"));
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
  }, []);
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
      />
      <p>{highlightMatch(item.name, searchValue)}</p>
    </div>
  );
};
