import classNames from "classnames";
import {
  HTMLInputTypeAttribute,
  ChangeEvent,
  KeyboardEvent,
  forwardRef,
  FocusEvent,
  ForwardedRef,
} from "react";

type Props = {
  name?: string;
  required?: boolean;
  label?: string;
  placeholder?: string;
  type?: HTMLInputTypeAttribute;
  value?: string | number;
  defaultValue?: string | number;
  containerStyle?: string;
  onBlur?: () => void;
  onFocus?: (event: FocusEvent<HTMLInputElement>) => void;
  onKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void;
  onChange?: (e: ChangeEvent<HTMLInputElement>) => void;
  inputStyle?: string;
  readonly?: boolean;
};

export const Input = forwardRef<HTMLInputElement | null, Props>(
  (
    {
      name,
      required,
      label,
      placeholder,
      type,
      value,
      defaultValue,
      containerStyle,
      onKeyDown,
      inputStyle,
      onBlur,
      onFocus,
      onChange,
      readonly,
    }: Props,
    ref: ForwardedRef<HTMLInputElement>,
  ) => {
    return (
      <div className={classNames("flex flex-col gap-1.5", containerStyle)}>
        {label && (
          <label
            htmlFor={name}
            className={classNames(
              "text-left text-xs font-normal text-muted-secondary",
            )}
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          name={name}
          defaultValue={defaultValue}
          value={value}
          onChange={onChange}
          onFocus={onFocus}
          onBlur={onBlur}
          type={type}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          readOnly={readonly}
          required={required}
          className={classNames(
            "rounded-lg border px-3 py-1 text-sm outline-primary",
            inputStyle,
          )}
        />
      </div>
    );
  },
);

Input.displayName = "Input";
