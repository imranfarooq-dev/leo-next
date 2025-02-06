import {
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  useMemo,
  useState,
} from "react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import Image from "next/image";
import AddIcon from "@/assets/icon/add.svg";
import Edit from "@/assets/icon/edit.svg";
import Trash from "@/assets/icon/trash.svg";
import MoreIcon from "@/assets/icon/more.svg";
import classNames from "classnames";
import { RenameModal } from "@/components/dashboard/list-section/modals/RenameModal";
import AddNestedListModal from "@/components/dashboard/list-section/modals/AddNestedListModal";
import { ConfirmationModal } from "@/components/common/modal/confirmation-modal";
import { deleteList as deleteListService } from "@/services/list-service";
import { useAuth } from "@clerk/nextjs";
import { useListStore } from "@/stores/useListStore";

type Props = {
  listId: string;
};

export const ListItemDropDown: FunctionComponent<PropsWithChildren<Props>> = ({
  listId,
}) => {
  const [isLoading, setLoading] = useState<boolean>(false);
  const [modals, setModals] = useState<{
    rename: boolean;
    delete: boolean;
    addNestedList: boolean;
  }>({
    rename: false,
    delete: false,
    addNestedList: false,
  });
  const { lists, deleteList, updateListOrder } = useListStore();
  const { getToken } = useAuth();

  const toggleModal = useCallback((modalName: keyof typeof modals) => {
    setModals((prev) => ({ ...prev, [modalName]: !prev[modalName] }));
  }, []);

  const menuItems = useMemo(
    () => [
      {
        icon: AddIcon,
        label: "Add sublist",
        onClick: () => toggleModal("addNestedList"),
      },
      {
        icon: Edit,
        label: "Rename",
        onClick: () => toggleModal("rename"),
      },
      {
        icon: Trash,
        label: "Delete",
        onClick: () => toggleModal("delete"),
      },
    ],
    [toggleModal],
  );

  const handleDelete = useCallback(async () => {
    try {
      setLoading(true);

      const token = await getToken();
      if (!token) return;

      const siblingListOrders: { id: string; order: number }[] | undefined =
        await deleteListService(listId, token);

      if (!siblingListOrders) return;

      deleteList(listId);
      updateListOrder(siblingListOrders);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      toggleModal("delete");
    }
  }, [getToken, listId, toggleModal, deleteList, updateListOrder]);
  return (
    <div>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <button
            className={classNames(
              " invisible rounded-lg p-1 hover:bg-light-tertiary focus:outline-none group-hover:visible",
            )}
          >
            <Image
              src={MoreIcon}
              alt="More Options"
              width={20}
              height={20}
              unoptimized={true}
            />
          </button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            className="rounded-lg bg-white p-1 shadow-lg focus:outline-none"
            sideOffset={5}
            align="center"
          >
            {menuItems.map((menuItem) => (
              <DropdownMenu.Item
                key={menuItem.label}
                className="flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-muted-secondary last:text-error hover:bg-light-foreground focus:outline-none"
                onClick={(event) => {
                  event.stopPropagation();
                  menuItem.onClick();
                }}
              >
                <Image
                  src={menuItem.icon}
                  alt={menuItem.label}
                  width={20}
                  height={20}
                  unoptimized={true}
                />
                <p className="text-sm font-medium">{menuItem.label}</p>
              </DropdownMenu.Item>
            ))}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>

      {modals.rename && (
        <RenameModal
          isOpen={modals.rename}
          listId={listId}
          onClose={() => toggleModal("rename")}
        />
      )}

      {modals.delete && (
        <ConfirmationModal
          heading={"Are you sure you want to delete this list?"}
          description={
            "All items within this list will also be removed from this list. This cannot be undone. "
          }
          isOpen={modals.delete}
          primaryButton={{
            label: "Delete",
            onClick: handleDelete,
            disabled: isLoading,
          }}
          secondaryButton={{
            label: "Cancel",
            onClick: () => toggleModal("delete"),
          }}
          handleClose={() => toggleModal("delete")}
        />
      )}

      {modals.addNestedList && (
        <AddNestedListModal
          parentId={listId}
          isOpen={modals.addNestedList}
          onClose={() => toggleModal("addNestedList")}
        />
      )}
    </div>
  );
};
