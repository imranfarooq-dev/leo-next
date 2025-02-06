import {
  useState,
  FunctionComponent,
  PropsWithChildren,
  ChangeEvent,
  useCallback,
} from "react";
import classNames from "classnames";
import Modal from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import Image from "next/image";
import MutedCross from "@/assets/icon/muted-cross.svg";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@clerk/nextjs";
import { addListAndNestedList } from "@/services/list-service";
import { handleListUpdate } from "@/shared/utils/listTreeHelper";
import { ListTree } from "@/types/dashboard";
import { useListStore } from "@/stores/useListStore";

type Props = {
  parentId: string;
  isOpen: boolean;
  onClose: () => void;
};

const AddNestedListModal: FunctionComponent<PropsWithChildren<Props>> = ({
  parentId,
  isOpen,
  onClose,
}) => {
  const [isLoading, setLoading] = useState<boolean>(false);
  const [name, setName] = useState<string>("");
  const { lists, addList } = useListStore();
  const { getToken } = useAuth();

  const handleInputChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setName(event.target.value);
    },
    [],
  );

  const handleAddClick = useCallback(async () => {
    try {
      setLoading(true);
      const token = await getToken();

      if (!token) return;

      const newListId = await addListAndNestedList(
        { list_name: name, parent_list_id: parentId },
        token,
      );

      if (!newListId) return;

      addList(
        {
          id: newListId,
          list_name: name,
          children: [] as ListTree[],
        },
        parentId,
      );
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
      onClose();
    }
  }, [getToken, name, onClose, parentId, addList]);

  return (
    <Modal isOpen={isOpen}>
      <div className={classNames("flex flex-col gap-6")}>
        <div className={classNames("flex items-center justify-between")}>
          <p className={classNames("text-2xl font-bold")}>Add sublist</p>
          <Button
            onClick={onClose}
            variant={"icon"}
            className={classNames("hover:bg-light-foreground")}
          >
            <Image
              src={MutedCross}
              alt={"muted-cross"}
              height={20}
              width={20}
              unoptimized={true}
            />
          </Button>
        </div>
        <Input
          placeholder={"Enter sublist name"}
          inputStyle={classNames("px-3 py-2 font-normal")}
          onChange={handleInputChange}
        />
        <div className={classNames("flex justify-between")}>
          <Button variant={"outline"} onClick={onClose}>
            Cancel
          </Button>
          <Button
            disabled={!name.length || isLoading}
            variant={"default"}
            className={classNames("px-5")}
            onClick={handleAddClick}
          >
            Add
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default AddNestedListModal;
