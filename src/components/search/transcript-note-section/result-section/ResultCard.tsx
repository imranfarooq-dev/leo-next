import {
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  useMemo,
} from "react";
import classNames from "classnames";
import {
  NoteSearchByDocument,
  NoteSearchImage,
  TranscriptSearchImage,
  TranscriptSearchByDocument,
} from "@/types/dashboard/search";
import { extractTextFromHtml, findTextSnippets } from "@/shared/utils";
import { useRouter } from "next/router";
import { ROUTES } from "@/shared/routes";
import { useSearchStore } from "@/stores/useSearchStore";

type Props = {
  image: TranscriptSearchImage | NoteSearchImage;
  document: TranscriptSearchByDocument | NoteSearchByDocument | undefined;
};

export const ResultCard: FunctionComponent<PropsWithChildren<Props>> = ({
  image,
  document,
}) => {
  const { searchValue, resetSearch } = useSearchStore();
  const router = useRouter();

  const isTranscriptSearch = (
    item: TranscriptSearchImage | NoteSearchImage,
  ): item is TranscriptSearchImage => {
    return "current_transcription_text" in item;
  };

  const displayText = useMemo(() => {
    const isTranscriptMode = isTranscriptSearch(image);

    const text = isTranscriptMode
      ? image.current_transcription_text || image.ai_transcription_text
      : image.notes_text;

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
    router.push(
      `${ROUTES.document}/${document?.document_id}?imageId=${image.id}`,
    ); // Does this work?
    resetSearch();
  }, [document?.document_id, image.id, router, resetSearch]);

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
        <p>{image.name}</p>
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
