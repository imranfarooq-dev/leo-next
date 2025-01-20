import {
  useState,
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  ChangeEvent,
} from "react";
import classNames from "classnames";
import { useListContext } from "@/contexts/useListContext";
import { ListAction } from "@/contexts/actions";
import { Button } from "@/components/ui/Button";
import Image from "next/image";
import MutedCross from "@/assets/icon/muted-cross.svg";
import { Input } from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";
import { addListAndNestedList } from "@/services/list-service";
import { useAuth } from "@clerk/nextjs";
import { ListTree } from "@/types/dashboard";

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
  const {
    state: { lists },
    dispatch,
  } = useListContext();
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

      const list = await addListAndNestedList({ list_name: name }, token);

      if (!list) return;

      dispatch({
        type: ListAction.SetLists,
        payload: [
          ...lists,
          {
            id: list.id,
            title: list.list_name,
            children: [] as ListTree[],
          },
        ],
      });
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      onClose();
    }
  }, [dispatch, getToken, lists, name, onClose]);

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
            />
          </Button>
        </div>
        <Input
          placeholder={"Enter list title"}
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
