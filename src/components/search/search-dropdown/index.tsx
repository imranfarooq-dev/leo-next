import { FunctionComponent, PropsWithChildren, useCallback } from "react";
import classNames from "classnames";
import { SearchDocumentAndList } from "@/types/dashboard/search";
import { ItemList } from "@/components/search/search-dropdown/ItemList";
import { useSearchStore } from "@/stores/useSearchStore";
import { extractTextFromHtml, findTextSnippets } from "@/shared/utils";
import Image from "next/image";
import Note from "@/assets/icon/note.svg";
import Transcribe from "@/assets/icon/transcribe.svg";
import { useRouter } from "next/router";
import { ROUTES } from "@/shared/routes";

type Props = {
  onResultClick: () => void;
};

export const SearchDropdown: FunctionComponent<PropsWithChildren<Props>> = ({
  onResultClick,
}) => {
  const router = useRouter();
  const {
    isLoading,
    resultsDocumentAndList,
    resultsTranscript,
    resultsNote,
    searchValue,
  } = useSearchStore();

  const hasResults =
    resultsDocumentAndList.length > 0 ||
    resultsTranscript.length > 0 ||
    resultsNote.length > 0;

  const highlightText = useCallback((text: string, searchQuery: string) => {
    if (!searchQuery) return text;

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

  return (
    <div
      className={classNames(
        "absolute left-0 right-0 top-full z-50 mt-1 flex max-h-80 flex-col gap-2 overflow-y-auto rounded-lg border bg-white p-4 shadow-lg",
      )}
    >
      <div
        className={classNames(
          "border-b pb-2 text-center text-sm text-gray-500",
        )}
      >
        Press enter to search everything
      </div>

      {isLoading && (
        <div
          className={classNames(
            "flex h-72 flex-col items-center justify-center text-center text-sm",
          )}
        >
          <div
            className={classNames(
              "size-10 animate-spin rounded-full border-4 border-light-tertiary border-t-primary",
            )}
          />
          <p className={classNames("mt-2 text-sm font-medium")}>Searching</p>
        </div>
      )}

      {!isLoading && hasResults && (
        <div className="flex flex-col gap-2">
          {resultsDocumentAndList.map((item: SearchDocumentAndList) => (
            <ItemList key={item.id} item={item} onResultClick={onResultClick} />
          ))}

          {resultsTranscript.map((doc) =>
            doc.images.map((image) => {
              const text =
                image.current_transcription_text || image.ai_transcription_text;
              const extractedText = extractTextFromHtml(text);
              const snippets = findTextSnippets(extractedText, searchValue, 8);
              if (snippets.length === 0) return null;
              return (
                <div
                  key={image.id}
                  onClick={async () => {
                    onResultClick();
                    await router.push(`${ROUTES.document}/${doc.document_id}`);
                  }}
                  className="flex cursor-pointer items-start gap-2 rounded-lg p-2 hover:bg-light-foreground"
                >
                  <Image
                    src={Transcribe}
                    alt="transcription-icon"
                    width={20}
                    height={20}
                    unoptimized={true}
                  />
                  <div className="flex flex-col">
                    <div className="text-sm font-medium">
                      <span className="text-muted">{doc.document_name}</span>
                      <span className="mx-1 text-muted">/</span>
                      <span className="text-muted">{image.name}</span>
                    </div>
                    <div className="text-sm">
                      {snippets.map((snippet, index) => (
                        <div key={index} className="mb-1 last:mb-0">
                          ... {highlightText(snippet, searchValue)} ...
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            }),
          )}

          {resultsNote.map((doc) =>
            doc.images.map((image) => {
              const extractedText = extractTextFromHtml(image.notes_text);
              const snippets = findTextSnippets(extractedText, searchValue, 8);
              if (snippets.length === 0) return null;
              return (
                <div
                  key={image.id}
                  onClick={async () => {
                    onResultClick();
                    await router.push(`${ROUTES.document}/${doc.document_id}`);
                  }}
                  className="flex cursor-pointer items-start gap-2 rounded-lg p-2 hover:bg-light-foreground"
                >
                  <Image
                    src={Note}
                    alt="note-icon"
                    width={20}
                    height={20}
                    unoptimized={true}
                  />
                  <div className="flex flex-col">
                    <div className="text-sm font-medium">
                      <span className="text-muted">{doc.document_name}</span>
                      <span className="mx-1 text-muted">/</span>
                      <span className="text-muted">{image.name}</span>
                    </div>
                    <div className="text-sm text-gray-600">
                      {snippets.map((snippet, index) => (
                        <div key={index} className="mb-1 last:mb-0">
                          ... {highlightText(snippet, searchValue)} ...
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            }),
          )}
        </div>
      )}

      {!isLoading && !hasResults && (
        <div className={classNames("text-center text-sm text-gray-500")}>
          No results found
        </div>
      )}
    </div>
  );
};
