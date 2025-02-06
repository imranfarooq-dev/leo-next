import {
  useState,
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  ChangeEvent,
} from "react";
import classNames from "classnames";
import { Button } from "@/components/ui/Button";
import Image from "next/image";
import MutedCross from "@/assets/icon/muted-cross.svg";
import { Input } from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";
import { addListAndNestedList } from "@/services/list-service";
import { useAuth } from "@clerk/nextjs";
import { ListTree } from "@/types/dashboard";
import { useListStore } from "@/stores/useListStore";
type Props = {
  isOpen: boolean;
  onClose: () => void;
};

export const AddListModal: FunctionComponent<PropsWithChildren<Props>> = ({
  isOpen,
  onClose,
}) => {
  const [name, setName] = useState<string>("");
  const [isLoading, setLoading] = useState<boolean>(false);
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

      const new_list_id = await addListAndNestedList(
        { list_name: name },
        token,
      );

      if (!new_list_id) return;

      addList({
        id: new_list_id,
        list_name: name,
        children: [] as ListTree[],
      });
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      onClose();
    }
  }, [getToken, name, onClose, addList]);

  return (
    <Modal isOpen={isOpen}>
      <div className={classNames("flex flex-col gap-6")}>
        <div className={classNames("flex items-center justify-between")}>
          <p className={classNames("text-2xl font-bold")}>Add list</p>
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
          placeholder={"Enter list name"}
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
