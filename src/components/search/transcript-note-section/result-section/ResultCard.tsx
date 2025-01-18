import {
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  useMemo,
} from "react";
import classNames from "classnames";
import {
  NoteSearch,
  NoteSearchImage,
  TranscriptionSearchImage,
  TranscriptSearch,
} from "@/types/dashboard/search";
import { extractTextFromHtml, findTextSnippets } from "@/shared/utils";
import { useSearchContext } from "@/contexts/useSearchContext";
import { useRouter } from "next/router";
import { ROUTES } from "@/shared/routes";
import { SearchAction } from "@/contexts/actions";

type Props = {
  image: TranscriptionSearchImage | NoteSearchImage;
  document: TranscriptSearch | NoteSearch | undefined;
};

export const ResultCard: FunctionComponent<PropsWithChildren<Props>> = ({
  image,
  document,
}) => {
  const {
    state: { searchValue },
    dispatch,
  } = useSearchContext();
  const router = useRouter();

  const isTranscriptSearch = (
    item: TranscriptionSearchImage | NoteSearchImage,
  ): item is TranscriptionSearchImage => {
    return "transcription" in item;
  };

  const displayText = useMemo(() => {
    const isTranscriptMode = isTranscriptSearch(image);

    const text = isTranscriptMode
      ? image.transcription.current_transcription_text ||
        image.transcription.ai_transcription_text
      : image.note.notes_text;

    const extractedText = extractTextFromHtml(text);
    return findTextSnippets(extractedText, searchValue);
  }, [image, searchValue]);

  const highlightText = useCallback((text: string, searchQuery: string) => {
    if (!searchQuery) return text;

    // Use positive lookahead to match the exact search query
    const regex = new RegExp(`(${searchQuery})`, "gi");
    const parts = text.split(regex);

    return parts.map((part, index) => {
      if (part.toLowerCase() === searchQuery.toLowerCase()) {
        return (
          <mark
            key={index}
            className="rounded bg-orange-secondary px-0.5 font-semibold"
          >
            {part}
          </mark>
        );
      }
      return part;
    });
  }, []);

  const handleClick = useCallback(() => {
    router.push(`${ROUTES.document}/${document?.id}?imageId=${image.id}`);
    dispatch({ type: SearchAction.ResetSearch });
  }, [dispatch, document?.id, image.id, router]);

  return (
    <div
      className={classNames("cursor-pointer rounded-lg border bg-white")}
      onClick={handleClick}
    >
      <div
        className={classNames(
          "flex gap-3 border-b px-4 py-1 text-xs text-muted",
        )}
      >
        <p>{document?.document_name}</p>
        <p>/</p>
        <p>{image.image_name}</p>
      </div>
      <div className={classNames("flex flex-col gap-2 text-sm")}>
        {displayText.map((text: string) => (
          <p
            key={text}
            className={classNames("border-b px-4 py-2 last:border-none")}
          >
            ... {highlightText(text, searchValue)} ...
          </p>
        ))}
      </div>
    </div>
  );
};
