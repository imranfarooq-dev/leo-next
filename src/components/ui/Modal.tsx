import { FunctionComponent, PropsWithChildren } from "react";
import classNames from "classnames";

type Props = {
  isOpen: boolean;
  className?: string;
};

const Dialog: FunctionComponent<PropsWithChildren<Props>> = ({
  isOpen,
  children,
  className,
}) => {
  return (
    <div
      className={classNames("fixed inset-0 z-10 transition-opacity", {
        "pointer-events-auto opacity-100": isOpen,
        "pointer-events-none opacity-0": !isOpen,
      })}
    >
      <div
        className={classNames("fixed inset-0 bg-overlay", {
          "opacity-100 duration-300 ease-out": isOpen,
          "opacity-0 duration-200 ease-in": !isOpen,
        })}
      />
      <div
        className="fixed inset-0 z-20 flex items-center justify-center overflow-y-auto text-center"
        onClick={(event) => event.stopPropagation()}
      >
        <div
          className={classNames(
            "relative max-h-[90%] transform overflow-hidden rounded-lg bg-white p-6 shadow-xl transition-all sm:w-full sm:max-w-md",
            className,
            {
              "translate-y-0 opacity-100 duration-300 ease-out sm:scale-100":
                isOpen,
              "translate-y-4 opacity-0 duration-200 ease-in sm:translate-y-0 sm:scale-95":
                !isOpen,
            },
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
};

export default Dialog;
