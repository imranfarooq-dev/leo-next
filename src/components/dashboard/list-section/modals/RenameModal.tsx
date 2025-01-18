import {
  useState,
  FunctionComponent,
  PropsWithChildren,
  ChangeEvent,
  useCallback,
} from "react";
import classNames from "classnames";
import Image from "next/image";
import CrossIcon from "@/assets/icon/muted-cross.svg";
import { ListAction } from "@/contexts/actions";
import { useListContext } from "@/contexts/useListContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { useAuth } from "@clerk/nextjs";
import { updateList } from "@/services/list-service";
import { handleListUpdate } from "@/shared/utils/listTreeHelper";

type Props = {
  isOpen: boolean;
  listId: number;
  onClose: () => void;
};

export const RenameModal: FunctionComponent<PropsWithChildren<Props>> = ({
  isOpen,
  listId,
  onClose,
}) => {
  const [isLoading, setLoading] = useState<boolean>(false);
  const [title, setTitle] = useState<string>("");
  const {
    state: { lists },
    dispatch,
  } = useListContext();
  const { getToken } = useAuth();

  const handleValueChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setTitle(event.target.value);
    },
    [],
  );

  const handleRenameSave = useCallback(async () => {
    try {
      setLoading(true);

      const token = await getToken();
      if (!token) return;

      const list = await updateList(title, listId, token);

      if (!list) return;

      const updatedListTree = handleListUpdate(
        lists,
        listId,
        "rename",
        list.list_name,
      );

      dispatch({ type: ListAction.SetLists, payload: updatedListTree });
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      onClose();
    }
  }, [dispatch, getToken, listId, lists, onClose, title]);

  return (
    <DropdownMenu.Root open={isOpen} onOpenChange={onClose}>
      <DropdownMenu.Trigger asChild>
        <div />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          className={classNames("translate-x-60 transform")}
          align="end"
        >
          <div
            className={classNames(
              "w-92 rounded-lg bg-white p-4 shadow-lg focus:outline-none",
            )}
          >
            <div
              className={classNames("mb-2 flex items-center justify-between")}
            >
              <h2 className="text-sm font-semibold">Rename</h2>
              <Button
                variant={"icon"}
                onClick={(event) => {
                  event.stopPropagation();
                  onClose();
                }}
                className={classNames("hover:bg-light-foreground")}
              >
                <Image
                  src={CrossIcon}
                  alt="Close"
                  width={20}
                  height={20}
                  className="cursor-pointer"
                />
              </Button>
            </div>
            <Input
              onFocus={(event) => event.stopPropagation()}
              type="text"
              value={title}
              onChange={handleValueChange}
              placeholder="Enter new title"
              inputStyle={classNames("py-2.5")}
            />

            <div className="mt-6 flex justify-between">
              <Button
                variant={"outline"}
                onClick={(event) => {
                  event.stopPropagation();
                  onClose();
                }}
                className={classNames("text-sm")}
              >
                Cancel
              </Button>
              <Button
                onClick={(event) => {
                  event.stopPropagation();
                  handleRenameSave();
                }}
                className={classNames("px-5 text-sm")}
                disabled={!title.trim() || isLoading}
              >
                Save
              </Button>
            </div>
          </div>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
};
