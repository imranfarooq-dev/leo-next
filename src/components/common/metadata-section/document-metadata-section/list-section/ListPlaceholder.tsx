import { ListTree } from "@/types/dashboard";
import { FunctionComponent, PropsWithChildren, useMemo } from "react";
import classNames from "classnames";
import { ListChip } from "@/components/common/metadata-section/document-metadata-section/list-section/ListChip";

type Props = {
  lists: ListTree[];
  maxVisibleLists: number;
  handleClick: () => void;
};

export const ListPlaceholder: FunctionComponent<PropsWithChildren<Props>> = ({
  lists,
  maxVisibleLists,
  handleClick,
}) => {
  const visibleLists = useMemo(
    () => lists?.slice(0, maxVisibleLists),
    [lists, maxVisibleLists],
  );
  const overFlowCount = useMemo(
    () => Math.max(0, lists?.length - maxVisibleLists),
    [lists?.length, maxVisibleLists],
  );

  return (
    <div
      onClick={handleClick}
      className={classNames(
        "flex flex-1 flex-wrap gap-2 rounded-md border border-transparent p-1 hover:cursor-pointer",
      )}
    >
      {visibleLists?.map((list) => (
        <ListChip key={list.id} label={list.list_name} />
      ))}
      {!!overFlowCount && <ListChip label={`+${overFlowCount}`} />}
    </div>
  );
};
