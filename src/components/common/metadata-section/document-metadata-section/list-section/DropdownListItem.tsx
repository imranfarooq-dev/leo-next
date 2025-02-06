import {
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  useMemo,
  useState,
} from "react";
import classNames from "classnames";
import Image from "next/image";
import ChevronDown from "@/assets/icon/chevron-down.svg";
import BulletListIcon from "@/assets/icon/bullet-list.svg";
import { ListTree } from "@/types/dashboard";
import { Checkbox } from "@/components/ui/Checkbox";
import { useListStore } from "@/stores/useListStore";

type Props = {
  item: ListTree;
  selectedList: {
    [key: string]: { checked: boolean; list: ListTree };
  };
  setSelectedList: (value: {
    [key: string]: { checked: boolean; list: ListTree };
  }) => void;
};

export const DropdownListItem: FunctionComponent<PropsWithChildren<Props>> = ({
  item,
  selectedList,
  setSelectedList,
}) => {
  const [isListOpen, setListOpen] = useState<boolean>(false);

  const { lists } = useListStore();

  const childrenExist = useMemo(
    () => !!item?.children?.length,
    [item.children],
  );

  const isChecked = useMemo(
    () => selectedList[item.id]?.checked ?? false,
    [item.id, selectedList],
  );

  const toggleOpenList = useCallback(() => {
    setListOpen((prev) => !prev);
  }, []);

  const handleUpdateSelection = useCallback(
    (id: string, isChecked: boolean) => {
      const newSelectedList = { ...selectedList };

      const updateRecursively = (items: ListTree[]): boolean => {
        for (const item of items) {
          if (item.id === id) {
            newSelectedList[item.id] = { checked: isChecked, list: item };
            updateChildren(item.children, isChecked);
            return true;
          }
          if (updateRecursively(item.children)) {
            return true;
          }
        }
        return false;
      };

      const updateChildren = (children: ListTree[], isChecked: boolean) => {
        for (const child of children) {
          newSelectedList[child.id] = { checked: isChecked, list: child };
          updateChildren(child.children, isChecked);
        }
      };

      updateRecursively(lists);
      setSelectedList(newSelectedList);
    },
    [lists, selectedList, setSelectedList],
  );

  return (
    <li>
      <div
        className={classNames(
          "group line-clamp-1 flex cursor-pointer items-center gap-1 p-2 text-sm font-normal text-muted-secondary",
        )}
      >
        <Checkbox
          className={classNames("pr-1")}
          checked={isChecked}
          onChange={(event) => {
            handleUpdateSelection(item.id, event.target.checked);
          }}
          inputStyle={classNames("accent-light-subtle")}
        />
        <Image
          src={BulletListIcon}
          alt="bullet icon"
          width={20}
          height={20}
          loading={"lazy"}
          unoptimized={true}
        />
        <p className={classNames("flex-1 truncate")}>{item.list_name}</p>

        {childrenExist && (
          <Image
            src={ChevronDown}
            alt="chevron-down"
            width={20}
            height={20}
            className={classNames("transition-transform duration-200", {
              "rotate-180": isListOpen,
            })}
            onClick={toggleOpenList}
            unoptimized={true}
          />
        )}
      </div>

      {isListOpen && childrenExist && (
        <ul className={classNames("pl-4")}>
          {item.children.map((child) => (
            <DropdownListItem
              key={child.id}
              item={child}
              selectedList={selectedList}
              setSelectedList={setSelectedList}
            />
          ))}
        </ul>
      )}
    </li>
  );
};
