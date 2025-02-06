import { FunctionComponent, useState } from "react";
import classNames from "classnames";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import Image from "next/image";
import { Editor } from "@tiptap/react";
import { FontSizes } from "@/shared/constants";
import { ChevronDown } from "lucide-react";
import BlackTick from "@/assets/icon/black-tick.svg";

type FontSizeDropdownProps = {
  editor: Editor;
  onFontSizeChange: (size: string | null) => void;
};

export const FontSizeDropdown: FunctionComponent<FontSizeDropdownProps> = ({
  editor,
  onFontSizeChange,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const currentFontSize = editor.getAttributes("textStyle").fontSize;

  const currentLabel =
    FontSizes.find((size) => size.value === (currentFontSize || "normal"))
      ?.label || "Normal";

  return (
    <DropdownMenu.Root open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenu.Trigger>
        <div
          className={classNames(
            "flex h-7 cursor-pointer items-center gap-1 rounded border bg-white px-3 py-1 text-sm",
            "hover:bg-light-foreground focus:outline-none",
            editor.isActive("textStyle", { fontSize: true }) &&
              "bg-light-foreground",
          )}
        >
          <span className={classNames("whitespace-nowrap")}>
            {currentLabel}
          </span>
          <ChevronDown
            className={classNames("h-4 w-4 transition-transform duration-200", {
              "rotate-180": isOpen,
            })}
          />
        </div>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          className={classNames(
            "overflow-hidden rounded-md border bg-white shadow-md",
          )}
          align="start"
          sideOffset={5}
        >
          <div className="p-1">
            {FontSizes.map((size) => (
              <DropdownMenu.Item
                key={size.value || "normal"}
                onSelect={() =>
                  onFontSizeChange(size.value === "normal" ? null : size.value)
                }
                className={classNames(
                  "relative flex h-9 select-none items-center justify-between px-2 text-sm leading-none",
                  "cursor-pointer rounded hover:bg-light-foreground focus:outline-none",
                  {
                    "bg-light-foreground":
                      (size.value || "normal") ===
                      (currentFontSize || "normal"),
                  },
                )}
              >
                <span>{size.label}</span>
                {(size.value || "normal") === (currentFontSize || "normal") && (
                  <Image
                    src={BlackTick}
                    alt="selected"
                    className={classNames("ml-2")}
                    unoptimized={true}
                  />
                )}
              </DropdownMenu.Item>
            ))}
          </div>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
};
