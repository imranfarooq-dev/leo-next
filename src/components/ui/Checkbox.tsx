import classNames from "classnames";
import {
  FunctionComponent,
  PropsWithChildren,
  MouseEvent,
  ChangeEvent,
} from "react";

type Props = {
  name?: string;
  id?: string;
  label?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  onClick?: (event: MouseEvent<HTMLDivElement | HTMLLabelElement>) => void;
  className?: string;
  inputStyle?: string;
};

export const Checkbox: FunctionComponent<PropsWithChildren<Props>> = ({
  label,
  checked,
  onChange,
  onClick,
  className,
  defaultChecked,
  name,
  id,
  inputStyle,
}) => {
  return (
    <div className={classNames("flex items-center space-x-2", className)}>
      <input
        name={name}
        id={id}
        type="checkbox"
        checked={checked}
        onChange={onChange}
        onClick={onClick}
        defaultChecked={defaultChecked}
        className={classNames(
          "size-4 cursor-pointer accent-primary",
          inputStyle,
        )}
      />
      {label && (
        <label
          htmlFor={id}
          className={classNames("cursor-pointer text-sm text-muted-secondary")}
        >
          {label}
        </label>
      )}
    </div>
  );
};
