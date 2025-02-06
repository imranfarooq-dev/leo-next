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
import { useAuth } from "@clerk/nextjs";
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
import { useEditorContext } from "@/contexts/useEditorContext";
import { useDocumentContext } from "@/contexts/useDocumentContext";
import { EditorMode } from "@/shared/constants";
import { debounce } from "lodash";
import { updateTranscription } from "@/services/transcription-service";
import { updateNote } from "@/services/note-service";
import {
  Document as DocumentType,
  Image as ImageType,
} from "@/types/dashboard";
import { DocumentAction, EditorAction } from "@/contexts/actions";
import { TranscriptionLoader } from "@/components/document/editors/transcription-loader";
import { handleAxiosError } from "@/shared/utils";
import { ToggleEditor } from "@/components/document/editors/toggle-editor";
import Save from "@/assets/icon/save.png";
import Image from "next/image";
import { HyperlinkTooltip } from "@/components/document/editors/text-editor/HyperlinkTooltip";
import TextStyle from "@tiptap/extension-text-style";
import { FontSize } from "@/shared/utils";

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
  const {
    state: { editorMode },
    dispatch: editorDispatch,
  } = useEditorContext();
  const {
    state: { selectedImage, showDocumentMetadata, documents },
    dispatch,
  } = useDocumentContext();

  const { getToken } = useAuth();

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
          "prose prose-p:my-0 prose-ul:my-0 prose-li:my-0 prose-ol:my-0 !leading-normal prose-a:text-blue-500 prose-a:cursor-pointer prose-h1:m-0 prose-h2:m-0",
          "prose-table:border prose-thead:border prose-th:border prose-td:border prose-tr:border prose-td:p-0",
          "text-sm text-muted-secondary group outline-none overflow-y-auto",
        ),
      },
    },
  });

  const checkUnsavedChanged = useCallback(() => {
    if (!editor || !selectedImage) return;

    const { notes_text, current_transcription_text, ai_transcription_text } =
      selectedImage as ImageType;
    const htmlContent = editor?.getHTML();

    const savedTranscription =
      current_transcription_text ?? ai_transcription_text;
    const savedNotes = notes_text;

    return (
      (isTranscribe && htmlContent !== savedTranscription) ||
      (isNote && htmlContent !== savedNotes)
    );
  }, [editor, isNote, isTranscribe, selectedImage]);

  handleUpdateEditorRef.current = useCallback(
    async (editor: Editor | null) => {
      if (!editor || !selectedImage || !showDocumentMetadata) return;

      const unsavedChanges = checkUnsavedChanged();
      if (!unsavedChanges) return;

      // Abort any pending request
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      // Create a new AbortController for the new request
      const abortController = new AbortController();
      abortControllerRef.current = abortController;

      // if no content set null
      const htmlTranscription: string | null = editor.getText().trim()
        ? editor.getHTML()
        : null;

      try {
        const token = await getToken();

        if (!token) return;

        // Determine the API call based on mode (isTranscribe or isNote)
        const updateField = isTranscribe
          ? await updateTranscription(
              token,
              {
                image_id: selectedImage.id,
                current_transcription_text: htmlTranscription,
              },
              abortController.signal,
            )
          : await updateNote(
              token,
              {
                image_id: selectedImage.id,
                notes_text: htmlTranscription,
              },
              abortController.signal,
            );

        if (!updateField) return;

        // Create updatedImage by merging the new field (transcription/notes)
        const updatedImage: ImageType = {
          ...selectedImage,
          [isTranscribe ? "transcriptions" : "notes"]: updateField,
        };

        // Update the document with the new image
        const updatedDocument: DocumentType = {
          ...showDocumentMetadata,
          images: showDocumentMetadata.images.map((image) =>
            image.id === updatedImage.id ? updatedImage : image,
          ),
        };

        // Update all documents in the list
        const updatedDocuments: DocumentType[] = documents.map((document) =>
          document.id === updatedDocument.id ? updatedDocument : document,
        );

        dispatch({
          type: DocumentAction.UpdateDocumentMetadata,
          payload: {
            documents: updatedDocuments,
            selectedImage: updatedImage,
            showDocumentMetadata: updatedDocument,
          },
        });
      } catch (error) {
        handleAxiosError(error);
      } finally {
        abortControllerRef.current = null;
      }
    },
    [
      checkUnsavedChanged,
      dispatch,
      documents,
      getToken,
      isTranscribe,
      selectedImage,
      showDocumentMetadata,
    ],
  );

  const handleEditorMode = useCallback(
    async (mode: EditorMode) => {
      if (!editor || editorMode === mode) return;

      const unsavedChanges = checkUnsavedChanged();

      if (unsavedChanges) {
        await handleUpdateEditorRef.current?.(editor);
      }

      editorDispatch({ type: EditorAction.SetEditorMode, payload: mode });
    },
    [checkUnsavedChanged, editor, editorDispatch, editorMode],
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

  useEffect(() => {
    if (!selectedImage || !editor) return;

    if (isNote && selectedImage.notes_text) {
      editor.commands.setContent(selectedImage.notes_text);
      return;
    }

    if (isTranscribe && selectedImage.transcription_id) {
      const { ai_transcription_text, current_transcription_text } =
        selectedImage as ImageType;

      // Set current_transcription_text if both are available, otherwise fallback to ai_transcription_text or current_transcription_text
      editor.commands.setContent(
        current_transcription_text ?? ai_transcription_text,
      );
      return;
    }

    // Fallback
    editor.commands.setContent("");
  }, [editor, editorMode, isNote, isTranscribe, selectedImage]);

  return (
    <div className={classNames("flex flex-1 flex-col overflow-hidden")}>
      <ToggleEditor
        isNote={isNote}
        isTranscribe={isTranscribe}
        handleEditorMode={handleEditorMode}
      />
      <div className={classNames("flex flex-1 flex-col gap-4 overflow-hidden")}>
        <EditorMenuBar editor={editor} />
        <div className={classNames("flex flex-1 flex-col overflow-y-auto")}>
          {isLoading ? (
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
        onClick={handleSaveClick}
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
