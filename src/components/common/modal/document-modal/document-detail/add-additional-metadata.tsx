import classNames from "classnames";
import { FunctionComponent, PropsWithChildren } from "react";
import crossIcon from "@/assets/icon/muted-cross.svg";
import addIcon from "@/assets/icon/add.svg";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { InputField } from "@/components/common/modal/document-modal/document-detail/index";

type Props = {
  handleAddFields: (field: InputField) => void;
  toggleDropdown: () => void;
  availableFields: InputField[];
};

const AdditionalMetadata: FunctionComponent<PropsWithChildren<Props>> = ({
  handleAddFields,
  toggleDropdown,
  availableFields,
}) => {
  return (
    <div
      className={classNames(
        "flex w-100 flex-col gap-3 rounded-lg bg-white p-4",
      )}
    >
      <div className={classNames("flex w-full items-center justify-between")}>
        <p
          className={classNames(
            "font-lato text-base font-bold leading-5 text-muted-secondary",
          )}
        >
          Add field
        </p>
        <Button
          variant={"icon"}
          className={classNames("text-muted-secondary")}
          onClick={toggleDropdown}
        >
          <Image
            src={crossIcon}
            alt="close-icon"
            width={20}
            height={20}
            unoptimized={true}
          />
        </Button>
      </div>
      <div className={classNames("w-full space-y-3")}>
        {availableFields.map((field) => (
          <div
            key={field.name}
            className={classNames("flex items-center gap-4")}
          >
            <div
              className={classNames(
                "flex flex-1 flex-col rounded-lg bg-light-accent px-2 py-2.5 font-lato text-sm font-normal",
              )}
            >
              {field.label}
            </div>
            <button
              className={classNames(
                "flex items-center justify-center gap-1.5 rounded-lg border-2 bg-white p-2.5 pr-5 text-sm font-semibold leading-5 text-muted-secondary",
              )}
              onClick={() => handleAddFields(field)}
            >
              <Image
                src={addIcon}
                alt="Add"
                className="h-4 w-4"
                unoptimized={true}
              />
              Add
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdditionalMetadata;
