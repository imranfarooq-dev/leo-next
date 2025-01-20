import classNames from "classnames";
import { FunctionComponent, PropsWithChildren } from "react";
import { EditorMode } from "@/shared/constants";

type Props = {
  isNote: boolean;
  isTranscribe: boolean;
  handleEditorMode: (mode: EditorMode) => void;
};

export const ToggleEditor: FunctionComponent<PropsWithChildren<Props>> = ({
  isNote,
  isTranscribe,
  handleEditorMode,
}) => {
  return (
    <div
      className={classNames(
        "relative grid grid-cols-2 rounded bg-muted-accent",
      )}
    >
      <span
        className={classNames("pointer-events-none absolute inset-0 m-0.5")}
      >
        <span
          className={classNames(
            "absolute inset-0 w-1/2 transform rounded bg-white transition",
            {
              "translate-x-0": isTranscribe,
              "translate-x-full": isNote,
            },
          )}
        />
      </span>
      <button
        className={classNames(
          "relative flex-1 px-3 py-2.5 text-sm font-medium text-muted transition",
          { "!text-black": isTranscribe },
        )}
        onClick={() => handleEditorMode(EditorMode.Transcript)}
      >
        Transcribe
      </button>
      <button
        className={classNames(
          "relative flex-1 gap-2 px-3 py-2.5 text-sm font-medium text-muted transition",
          { "!text-black": isNote },
        )}
        onClick={() => handleEditorMode(EditorMode.Note)}
      >
        Annotate
      </button>
    </div>
  );
};
