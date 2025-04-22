"use client";

import {
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import classNames from "classnames";
import { Editor, EditorContent, useEditor } from "@tiptap/react";
import { EditorMenuBar } from "@/components/document/editors/text-editor/EditorMenuBar";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Superscript from "@tiptap/extension-superscript";
import Subscript from "@tiptap/extension-subscript";
import TextAlign from "@tiptap/extension-text-align";
import OrderedList from "@tiptap/extension-ordered-list";
import BulletList from "@tiptap/extension-bullet-list";
import ListItem from "@tiptap/extension-list-item";
import Link from "@tiptap/extension-link";
import Document from "@tiptap/extension-document";
import Paragraph from "@tiptap/extension-paragraph";
import Placeholder from "@tiptap/extension-placeholder";
import Table from "@tiptap/extension-table";
import TableCell from "@tiptap/extension-table-cell";
import TableHeader from "@tiptap/extension-table-header";
import TableRow from "@tiptap/extension-table-row";
import { EditorMode } from "@/shared/constants";
import { debounce } from "lodash";
import { updateTranscription } from "@/services/transcription-service";
import { updateNote } from "@/services/note-service";
import { Image as ImageType } from "@/types/dashboard";
import { TranscriptionLoader } from "@/components/document/editors/transcription-loader";
import { handleAxiosError } from "@/shared/utils";
import { ToggleEditor } from "@/components/document/editors/toggle-editor";
import Save from "@/assets/icon/save.png";
import Image from "next/image";
import { HyperlinkTooltip } from "@/components/document/editors/text-editor/HyperlinkTooltip";
import TextStyle from "@tiptap/extension-text-style";
import { FontSize } from "@/shared/utils";
import { useDocumentStore } from "@/stores/useDocumentStore";
import { useEditorStore } from "@/stores/useEditorStore";
import { toast } from "sonner";

type Props = {
  isLoading: boolean;
};

const anchorTag = "A";
const newWindow = "_blank";

export const TextEditor: FunctionComponent<PropsWithChildren<Props>> = ({
  isLoading,
}) => {
  const [hyperlinkHover, setHyperlinkHover] = useState<{
    url: string;
    position: { x: number; y: number };
  }>({ url: "", position: { x: 0, y: 0 } });

  const abortControllerRef = useRef<AbortController | null>(null);
  const handleUpdateEditorRef =
    useRef<(editor: Editor | null) => Promise<void>>();
  const editorContainerRef = useRef<HTMLDivElement>(null);

  const { editorMode, setEditorMode } = useEditorStore();
  const { selectedImageId, currentDocument, updateImage, setHandleSaveClick } =
    useDocumentStore();

  const isTranscribe = useMemo(
    () => EditorMode.Transcript === editorMode,
    [editorMode],
  );
  const isNote = useMemo(() => EditorMode.Note === editorMode, [editorMode]);

  const debounceEditor = useCallback(
    debounce(async (editor: Editor | null) => {
      await handleUpdateEditorRef.current?.(editor);
    }, 5000),
    [],
  );
  useEffect(() => {
    if (editorContainerRef.current) {
      editorContainerRef.current.scrollTop = 0;
    }
  }, []);

  const editor: Editor | null = useEditor({
    extensions: [
      TextStyle,
      FontSize.configure({
        types: ["textStyle"],
      }),
      Document,
      Paragraph,
      StarterKit,
      Underline,
      Superscript,
      Subscript,
      ListItem,
      BulletList,
      Table.configure({
        resizable: true,
      }),
      TableRow,
      TableHeader,
      TableCell,
      OrderedList,
      Placeholder.configure({
        placeholder: `Write something ...`,
        showOnlyCurrent: false,
        emptyNodeClass: classNames(
          "first:before:group-focus:hidden first:before:text-muted first:before:content-[attr(data-placeholder)] first:before:float-left first:before:pointer-events-none first:before:h-0 first:focus:text-transparent before:focus:text-transparent ",
        ),
      }),
      Link.configure({ openOnClick: false, linkOnPaste: true }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
    ],
    immediatelyRender: false,
    onUpdate: (props: { editor: Editor }) => debounceEditor(editor),
    editorProps: {
      attributes: {
        class: classNames(
          "prose prose-p:w-[100%]",
          "prose prose-p:my-0 prose-ul:my-0 prose-li:my-0 prose-ol:my-0 !leading-normal prose-a:text-blue-500 prose-a:cursor-pointer prose-h1:m-0 prose-h2:m-0",
          "prose-table:border prose-thead:border prose-th:border prose-td:border prose-tr:border prose-td:p-0",
          "text-sm text-muted-secondary group outline-none overflow-y-auto !overflow-visible w-full max-w-full",
        ),
      },
    },
  });

  const checkUnsavedChanged = useCallback(() => {
    if (!editor || !selectedImageId) return;
    const selectedImage: ImageType | undefined = currentDocument?.images.find(
      (image) => image.id === selectedImageId,
    );
    if (!selectedImage) return;

    const { notes_text, current_transcription_text, ai_transcription_text } =
      selectedImage;

    // Get current content - use same logic as save function
    const currentContent = editor.getText().trim() ? editor.getHTML() : null;

    const savedTranscription =
      current_transcription_text ?? ai_transcription_text;
    const savedNotes = notes_text;

    return (
      (isTranscribe && currentContent !== savedTranscription) ||
      (isNote && currentContent !== savedNotes)
    );
  }, [editor, isNote, isTranscribe, selectedImageId, currentDocument]);

  handleUpdateEditorRef.current = useCallback(
    async (editor: Editor | null) => {
      if (!editor || !selectedImageId || !currentDocument) return;

      const unsavedChanges = checkUnsavedChanged();
      if (!unsavedChanges) return;

      // Abort any pending request
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      // Create a new AbortController for the new request
      const abortController = new AbortController();
      abortControllerRef.current = abortController;

      // if no content set empty string instead of null for current_transcription_text
      const htmlTranscription: string | null = editor.getText().trim()
        ? editor.getHTML()
        : isTranscribe
          ? ""
          : null;

      try {
        if (isTranscribe) {
          await updateTranscription(
            selectedImageId,
            {
              current_transcription_text: htmlTranscription,
            },
            abortController.signal,
          );
        } else {
          await updateNote(
            selectedImageId,
            {
              notes_text: htmlTranscription,
            },
            abortController.signal,
          );
        }

        updateImage(
          selectedImageId,
          isTranscribe
            ? {
                current_transcription_text: htmlTranscription,
              }
            : {
                notes_text: htmlTranscription,
                note_exists: Boolean(
                  htmlTranscription && htmlTranscription.trim(),
                ),
              },
        );
      } catch (error) {
        handleAxiosError(error);
      } finally {
        const cursorPosition = editor.state.selection;
        const anchorPosition = cursorPosition.$anchor.pos;
        setTimeout(() => {
          editor.chain().focus().setTextSelection(anchorPosition).run();
        }, 0);

        abortControllerRef.current = null;
      }
    },
    [
      checkUnsavedChanged,
      isTranscribe,
      selectedImageId,
      currentDocument,
      updateImage,
    ],
  );

  const handleEditorMode = useCallback(
    async (mode: EditorMode) => {
      if (!editor || editorMode === mode) return;

      const unsavedChanges = checkUnsavedChanged();

      if (unsavedChanges) {
        await handleUpdateEditorRef.current?.(editor);
      }

      setEditorMode(mode);
    },
    [checkUnsavedChanged, editor, editorMode, setEditorMode],
  );

  const handleBeforeUnload = useCallback(
    async (event: BeforeUnloadEvent) => {
      const hasUnsavedChanges = checkUnsavedChanged();
      if (!hasUnsavedChanges) return;

      event.preventDefault();
      if (handleUpdateEditorRef.current && editor) {
        await handleUpdateEditorRef.current(editor);
      }
    },
    [checkUnsavedChanged, editor],
  );

  const handleSaveClick = useCallback(async () => {
    if (!editor || !handleUpdateEditorRef.current) return;

    await handleUpdateEditorRef.current(editor);
  }, [editor]);

  useEffect(() => {
    const unsavedChanges = checkUnsavedChanged();
    if (unsavedChanges) {
      setHandleSaveClick(handleSaveClick);
    }
  }, [selectedImageId, currentDocument]);

  const handleMouseOverLink = useCallback((event: Event) => {
    const target = event.target as HTMLAnchorElement;
    if (target.tagName !== anchorTag && !target.href) return;

    const rect = target.getBoundingClientRect();
    setHyperlinkHover({
      url: target.href,
      position: {
        x: rect.left + window.scrollX,
        y: rect.top + window.scrollY - 30,
      },
    });
  }, []);

  const handleMouseLeaveLink = useCallback(() => {
    setHyperlinkHover({
      url: "",
      position: { x: 0, y: 0 },
    });
  }, []);

  const handleClickLink = useCallback((event: Event) => {
    const target = event.target as HTMLAnchorElement;
    if (target.tagName !== anchorTag || !target.href) return;
    event.preventDefault();
    window.open(target.href, newWindow);
  }, []);

  useEffect(() => {
    const editorElement = document.querySelector(".ProseMirror");
    if (!editorElement) return;

    editorElement.addEventListener("mouseover", handleMouseOverLink);
    editorElement.addEventListener("mouseleave", handleMouseLeaveLink);
    editorElement.addEventListener("click", handleClickLink);

    return () => {
      editorElement.removeEventListener("mouseover", handleMouseOverLink);
      editorElement.removeEventListener("mouseleave", handleMouseLeaveLink);
      editorElement.removeEventListener("click", handleClickLink);
    };
  }, [handleMouseOverLink, handleMouseLeaveLink, handleClickLink, editor]);

  useEffect(() => {
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [handleBeforeUnload]);

  const selectedTranscriptionText = useMemo(() => {
    if (!isTranscribe) return null;
    if (!currentDocument || !currentDocument?.images || !selectedImageId)
      return null;
    const selectedImage: ImageType | undefined = currentDocument.images.find(
      (img) => img.id === selectedImageId,
    );

    if (!selectedImage) return null;

    if ("current_transcription_text" in selectedImage) {
      return selectedImage.current_transcription_text;
    }

    return null;
  }, [currentDocument?.images, selectedImageId, isTranscribe]);

  const selectedAITranscriptionText = useMemo(() => {
    if (!isTranscribe) return null;
    if (!currentDocument || !currentDocument?.images || !selectedImageId)
      return null;
    const selectedImage: ImageType | undefined = currentDocument.images.find(
      (img) => img.id === selectedImageId,
    );

    if (!selectedImage) return null;

    if ("ai_transcription_text" in selectedImage) {
      return selectedImage.ai_transcription_text;
    }
  }, [currentDocument?.images, selectedImageId, isTranscribe]);

  useEffect(() => {
    if (!selectedImageId || !editor) return;
    const selectedImage: ImageType | undefined = currentDocument?.images.find(
      (image) => image.id === selectedImageId,
    );
    if (!selectedImage) return;

    if (isNote && selectedImage.notes_text) {
      editor.commands.setContent(selectedImage.notes_text);
      return;
    }

    if (isTranscribe) {
      const { ai_transcription_text, current_transcription_text } =
        selectedImage;
      // Set current_transcription_text if available, otherwise fallback to ai_transcription_text
      editor.commands.setContent(
        current_transcription_text ?? ai_transcription_text ?? "",
      );
      return;
    }

    // Fallback
    editor.commands.setContent("");
  }, [
    editor,
    editorMode,
    isNote,
    isTranscribe,
    selectedImageId,
    selectedTranscriptionText,
    selectedAITranscriptionText,
  ]);

  return (
    <div className={classNames("flex flex-1 flex-col overflow-hidden")}>
      <ToggleEditor
        isNote={isNote}
        isTranscribe={isTranscribe}
        handleEditorMode={handleEditorMode}
      />
      <div className={classNames("flex flex-1 flex-col gap-4 overflow-hidden")}>
        <EditorMenuBar editor={editor} />
        <div
          ref={editorContainerRef}
          className={classNames("flex  flex-1 flex-col overflow-y-auto")}
        >
          {isLoading && isTranscribe ? (
            <TranscriptionLoader />
          ) : (
            <div>
              <EditorContent editor={editor} />
              {hyperlinkHover.url && (
                <HyperlinkTooltip config={hyperlinkHover} />
              )}
            </div>
          )}
        </div>
        <div className={classNames("flex justify-end")}></div>
      </div>
      <div
        onClick={async () => {
          await handleSaveClick();
          toast.success("Changes saved.");
        }}
        className={classNames(
          "flex max-w-fit cursor-pointer items-center gap-2 self-end rounded-lg p-2 text-primary hover:bg-light-foreground",
        )}
      >
        <Image
          src={Save}
          alt={"save-icon"}
          width={20}
          height={20}
          unoptimized={true}
        />
        Save
      </div>
    </div>
  );
};
