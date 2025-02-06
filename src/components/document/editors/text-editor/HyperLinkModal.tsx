import React, {
  useState,
  FunctionComponent,
  PropsWithChildren,
  useCallback,
} from "react";
import classNames from "classnames";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import MutedCross from "@/assets/icon/muted-cross.svg";
import { Input } from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";
import { toast } from "sonner";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onSave: (url: string) => void;
};

export const HyperLinkModal: FunctionComponent<PropsWithChildren<Props>> = ({
  isOpen,
  onClose,
  onSave,
}) => {
  const [url, setUrl] = useState<string>("");

  const handleInputChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setUrl(event.target.value);
    },
    [],
  );

  const checkValidUrl = useCallback((url: string): boolean => {
    try {
      new URL(url);
      return true;
    } catch (e) {
      toast.error("Invalid URL");
      return false;
    }
  }, []);

  const handleSave = useCallback(() => {
    try {
      const isValidUrl = checkValidUrl(url);
      if (!isValidUrl) return;
      onSave(url);
      onClose();
    } catch (error) {
      console.error(error);
    } finally {
      setUrl("");
    }
  }, [checkValidUrl, onClose, onSave, url]);

  return (
    <Modal isOpen={isOpen}>
      <div className={classNames("flex flex-col gap-6")}>
        <div className={classNames("flex items-center justify-between")}>
          <p className={classNames("text-2xl font-bold")}>Add link</p>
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
          value={url}
          placeholder={"Enter link"}
          inputStyle={classNames("px-3 py-2 font-normal")}
          onChange={handleInputChange}
        />
        <div className={classNames("flex justify-between")}>
          <Button variant={"outline"} onClick={onClose}>
            Cancel
          </Button>
          <Button
            disabled={!url.length}
            variant={"default"}
            className={classNames("px-5")}
            onClick={handleSave}
          >
            Add
          </Button>
        </div>
      </div>
    </Modal>
  );
};
