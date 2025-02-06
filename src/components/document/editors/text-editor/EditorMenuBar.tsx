import {
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  useMemo,
  useState,
} from "react";
import { Editor } from "@tiptap/react";
import classNames from "classnames";
import { Button } from "@/components/ui/Button";
import Image from "next/image";
import Bold from "@/assets/icon/bold.svg";
import Italic from "@/assets/icon/italic.svg";
import Underline from "@/assets/icon/underline.svg";
import Strikethrough from "@/assets/icon/strikethrough.svg";
import Superscript from "@/assets/icon/superscript.svg";
import BulletList from "@/assets/icon/bullet-list.svg";
import NumberList from "@/assets/icon/number-list.svg";
import IncreaseIndent from "@/assets/icon/increase-indent.svg";
import DecreaseIndent from "@/assets/icon/decrease-indent.svg";
import StrokeLink from "@/assets/icon/stroke-link.svg";
import StrokeUnlink from "@/assets/icon/stroke-unlink.svg";
import Table from "@/assets/icon/table.svg";
import DeleteTable from "@/assets/icon/table-delete.svg";
import ArrowUpLine from "@/assets/icon/arrow-up-line.svg";
import ArrowDownLine from "@/assets/icon/arrow-down-line.svg";
import ArrowLeftLine from "@/assets/icon/arrow-left-line.svg";
import ArrowRightLine from "@/assets/icon/arrow-right-line.svg";
import DeleteRow from "@/assets/icon/delete-row.svg";
import DeleteColumn from "@/assets/icon/delete-column.svg";
import { StatusDropdown } from "@/components/document/editors/status-dropdown";
import { toast } from "sonner";
import { EditorMode } from "@/shared/constants";
import { useEditorContext } from "@/contexts/useEditorContext";
import { HyperLinkModal } from "@/components/document/editors/text-editor/HyperLinkModal";
import { ToolTip } from "@/components/ui/tooltip";
import { FontSizeDropdown } from "@/components/document/editors/fontsize-dropdown";

type Props = {
  editor: Editor | null;
};

export const EditorMenuBar: FunctionComponent<PropsWithChildren<Props>> = ({
  editor,
}) => {
  const [isHyperLinkModalOpen, setIsHyperLinkModalOpen] =
    useState<boolean>(false);

  const {
    state: { editorMode },
  } = useEditorContext();

  const toggleBold = useCallback(() => {
    if (!editor) return;
    editor.chain().focus().toggleBold().run();
  }, [editor]);

  const toggleItalic = useCallback(() => {
    if (!editor) return;
    editor.chain().focus().toggleItalic().run();
  }, [editor]);

  const toggleUnderline = useCallback(() => {
    if (!editor) return;
    editor.chain().focus().toggleUnderline().run();
  }, [editor]);

  const toggleStrikethrough = useCallback(() => {
    if (!editor) return;
    editor.chain().focus().toggleStrike().run();
  }, [editor]);

  const toggleSuperscript = useCallback(() => {
    if (!editor) return;
    editor.chain().focus().toggleSuperscript().run();
  }, [editor]);

  const toggleBulletList = useCallback(() => {
    if (!editor) return;
    editor.chain().focus().toggleBulletList().run();
  }, [editor]);

  const toggleNumberList = useCallback(() => {
    if (!editor) return;
    editor.chain().focus().toggleOrderedList().run();
  }, [editor]);

  const handleIncreaseIndent = useCallback(() => {
    if (!editor || !editor.can().sinkListItem("listItem")) {
      toast.error(
        "Cannot increase indent: This list item is already at the maximum nesting level",
      );
      return;
    }
    editor.chain().focus().sinkListItem("listItem").run();
  }, [editor]);

  const handleDecreaseIndent = useCallback(() => {
    if (!editor || !editor.can().liftListItem("listItem")) {
      toast.error(
        "Cannot decrease indent: This list item is already at the top-level and cannot be un-nested further",
      );
      return;
    }
    editor.chain().focus().liftListItem("listItem").run();
  }, [editor]);

  const toggleLinkUrlModal = useCallback(() => {
    setIsHyperLinkModalOpen((prev) => !prev);
  }, []);

  const checkValidUrl = useCallback((url: string): boolean => {
    try {
      new URL(url);
      return true;
    } catch (e) {
      return false;
    }
  }, []);

  const handleFontSize = useCallback(
    (size: string | null) => {
      if (!editor) return;
      if (size === null) {
        editor.chain().selectAll().unsetFontSize().run();
      } else {
        editor.chain().selectAll().setFontSize(size).run();
      }
    },
    [editor],
  );

  const handleSetLink = useCallback(
    (url: string) => {
      const isValidUrl = checkValidUrl(url);
      if (!editor || !isValidUrl) return;

      editor
        .chain()
        .focus()
        .extendMarkRange("link")
        .setLink({ href: url })
        .run();
      setIsHyperLinkModalOpen(false);
    },
    [checkValidUrl, editor],
  );

  const handleUnsetLink = useCallback(() => {
    if (!editor) return;
    editor.chain().focus().unsetLink().run();
  }, [editor]);

  const handleInsertTable = useCallback(() => {
    if (!editor) return;

    editor.chain().focus().insertTable({ rows: 3, cols: 3 }).run();
  }, [editor]);

  const handleDeleteTable = useCallback(() => {
    if (!editor) return;

    editor.chain().focus().deleteTable().run();
  }, [editor]);

  const handleAddRowBefore = useCallback(() => {
    if (!editor) return;

    editor.chain().focus().addRowBefore().run();
  }, [editor]);

  const handleAddRowAfter = useCallback(() => {
    if (!editor) return;

    editor.chain().focus().addRowAfter().run();
  }, [editor]);

  const handleAddColumnBefore = useCallback(() => {
    if (!editor) return;

    editor.chain().focus().addColumnBefore().run();
  }, [editor]);

  const handleAddColumnAfter = useCallback(() => {
    if (!editor) return;

    editor.chain().focus().addColumnAfter().run();
  }, [editor]);

  const handleDeleteRow = useCallback(() => {
    if (!editor) return;

    editor.chain().focus().deleteRow().run();
  }, [editor]);

  const handleDeleteColumn = useCallback(() => {
    if (!editor) return;

    editor.chain().focus().deleteColumn().run();
  }, [editor]);

  const isTranscribe = useMemo(
    () => EditorMode.Transcript === editorMode,
    [editorMode],
  );

  if (!editor) return;

  return (
    <div className={classNames("flex gap-2 border-b py-4")}>
      <div className={classNames("flex flex-1 flex-row flex-wrap gap-1")}>
        <div className={classNames("flex flex-row gap-[1px]")}>
          {editor && (
            <FontSizeDropdown
              editor={editor}
              onFontSizeChange={handleFontSize}
            />
          )}
        </div>
        <div className={classNames("flex flex-row gap-[1px]")}>
          <ToolTip label={"Bold"}>
            <Button
              variant={"icon"}
              onClick={toggleBold}
              className={classNames({
                "bg-light-foreground": editor.isActive("bold"),
              })}
            >
              <Image src={Bold} alt={"bold-icon"} unoptimized={true} />
            </Button>
          </ToolTip>
          <ToolTip label={"Italic"}>
            <Button
              variant={"icon"}
              onClick={toggleItalic}
              className={classNames({
                "bg-light-foreground": editor.isActive("italic"),
              })}
            >
              <Image src={Italic} alt={"italic-icon"} unoptimized={true} />
            </Button>
          </ToolTip>
          <ToolTip label={"Underline"}>
            <Button
              variant={"icon"}
              onClick={toggleUnderline}
              className={classNames({
                "bg-light-foreground": editor.isActive("underline"),
              })}
            >
              <Image
                src={Underline}
                alt={"underline-icon"}
                unoptimized={true}
              />
            </Button>
          </ToolTip>
          <ToolTip label={"Strikethrough"}>
            <Button
              variant={"icon"}
              onClick={toggleStrikethrough}
              className={classNames({
                "bg-light-foreground": editor.isActive("strike"),
              })}
            >
              <Image
                src={Strikethrough}
                alt={"strikethrough-icon"}
                unoptimized={true}
              />
            </Button>
          </ToolTip>
        </div>
        <div className={classNames("flex flex-row gap-[1px]")}>
          <ToolTip label={"Superscript"}>
            <Button
              variant={"icon"}
              onClick={toggleSuperscript}
              className={classNames({
                "bg-light-foreground": editor.isActive("superscript"),
              })}
            >
              <Image
                src={Superscript}
                alt={"superscript-icon"}
                unoptimized={true}
              />
            </Button>
          </ToolTip>
        </div>
        <div className={classNames("flex flex-row gap-[1px]")}>
          <ToolTip label={"Bullet List"}>
            <Button
              variant={"icon"}
              onClick={toggleBulletList}
              className={classNames({
                "bg-light-foreground": editor.isActive("bulletList"),
              })}
            >
              <Image
                src={BulletList}
                alt={"bullet-list-icon"}
                unoptimized={true}
              />
            </Button>
          </ToolTip>
          <ToolTip label={"Ordered List"}>
            <Button
              variant={"icon"}
              onClick={toggleNumberList}
              className={classNames({
                "bg-light-foreground": editor.isActive("orderedList"),
              })}
            >
              <Image
                src={NumberList}
                alt={"number-list-icon"}
                unoptimized={true}
              />
            </Button>
          </ToolTip>
          <ToolTip label={"Increase Indent"}>
            <Button variant={"icon"} onClick={handleIncreaseIndent}>
              <Image
                src={IncreaseIndent}
                alt={"increase-indent-icon"}
                unoptimized={true}
              />
            </Button>
          </ToolTip>
          <ToolTip label={"Decrease Indent"}>
            <Button variant={"icon"} onClick={handleDecreaseIndent}>
              <Image
                src={DecreaseIndent}
                alt={"decrease-indent-icon"}
                unoptimized={true}
              />
            </Button>
          </ToolTip>
        </div>
        <div className={classNames("flex flex-row gap-[1px]")}>
          <ToolTip label={"Link"}>
            <Button
              variant={"icon"}
              onClick={toggleLinkUrlModal}
              className={classNames({
                "bg-light-foreground": editor.isActive("link"),
              })}
            >
              <Image
                src={StrokeLink}
                alt={"stroke-link-icon"}
                unoptimized={true}
              />
            </Button>
          </ToolTip>
          <ToolTip label={"Unlink"}>
            <Button variant={"icon"} onClick={handleUnsetLink}>
              <Image
                src={StrokeUnlink}
                alt={"stroke-unlink-icon"}
                unoptimized={true}
              />
            </Button>
          </ToolTip>
        </div>
        <div className={classNames("flex flex-row gap-[1px]")}>
          <ToolTip label={"Add Table"}>
            <Button variant={"icon"} onClick={handleInsertTable}>
              <Image src={Table} alt={"table-icon"} unoptimized={true} />
            </Button>
          </ToolTip>
          <ToolTip label={"Delete Table"}>
            <Button variant={"icon"} onClick={handleDeleteTable}>
              <Image src={DeleteTable} alt={"table-icon"} unoptimized={true} />
            </Button>
          </ToolTip>
          <ToolTip label={"Insert Row Above"}>
            <Button variant={"icon"} onClick={handleAddRowBefore}>
              <Image src={ArrowUpLine} alt={"table-icon"} unoptimized={true} />
            </Button>
          </ToolTip>
          <ToolTip label={"Insert Row Below"}>
            <Button variant={"icon"} onClick={handleAddRowAfter}>
              <Image
                src={ArrowDownLine}
                alt={"table-icon"}
                unoptimized={true}
              />
            </Button>
          </ToolTip>
          <ToolTip label={"Insert Column Right"}>
            <Button variant={"icon"} onClick={handleAddColumnAfter}>
              <Image
                src={ArrowRightLine}
                alt={"table-icon"}
                unoptimized={true}
              />
            </Button>
          </ToolTip>
          <ToolTip label={"Insert Column Left"}>
            <Button variant={"icon"} onClick={handleAddColumnBefore}>
              <Image
                src={ArrowLeftLine}
                alt={"table-icon"}
                unoptimized={true}
              />
            </Button>
          </ToolTip>
          <ToolTip label={"Delete Row"}>
            <Button variant={"icon"} onClick={handleDeleteRow}>
              <Image
                src={DeleteRow}
                alt={"table-icon"}
                width={16}
                height={16}
                unoptimized={true}
              />
            </Button>
          </ToolTip>
          <ToolTip label={"Delete Column"}>
            <Button variant={"icon"} onClick={handleDeleteColumn}>
              <Image
                src={DeleteColumn}
                alt={"table-icon"}
                width={16}
                height={16}
                unoptimized={true}
              />
            </Button>
          </ToolTip>
        </div>
      </div>

      <HyperLinkModal
        isOpen={isHyperLinkModalOpen}
        onClose={toggleLinkUrlModal}
        onSave={handleSetLink}
      />
      {isTranscribe && <StatusDropdown editor={editor} />}
    </div>
  );
};
