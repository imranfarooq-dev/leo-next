import axios from "axios";
import { AxiosErrorCodes } from "@/shared/constants";
import { toast } from "sonner";
import { Extension } from "@tiptap/core";
import "@tiptap/extension-text-style";

export type FontSizeOptions = {
  types: string[];
};

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    fontSize: {
      setFontSize: (fontSize: string) => ReturnType;
      unsetFontSize: () => ReturnType;
    };
  }
}

export const FontSize = Extension.create<FontSizeOptions>({
  name: "fontSize",

  addOptions() {
    return {
      types: ["textStyle"],
    };
  },

  addGlobalAttributes() {
    return [
      {
        types: this.options.types,
        attributes: {
          fontSize: {
            default: null,
            parseHTML: (element) =>
              element.style.fontSize?.replace(/['"]+/g, ""),
            renderHTML: (attributes) => {
              if (!attributes.fontSize) {
                return {};
              }
              return {
                style: `font-size: ${attributes.fontSize}`,
              };
            },
          },
        },
      },
    ];
  },

  addCommands() {
    return {
      setFontSize:
        (fontSize) =>
        ({ chain }) => {
          return chain().setMark("textStyle", { fontSize }).run();
        },
      unsetFontSize:
        () =>
        ({ chain }) => {
          return chain()
            .setMark("textStyle", { fontSize: null })
            .removeEmptyTextStyle()
            .run();
        },
    };
  },
});

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toISOString().split("T")[0];
};

export const formatDateToCustomString = (
  dateString: string | undefined | null,
): string | undefined => {
  if (!dateString) return undefined;

  const date = new Date(dateString);

  const optionsDate: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "long",
    year: "numeric",
  };

  const optionsTime: Intl.DateTimeFormatOptions = {
    hour: "numeric",
    minute: "numeric",
    hour12: true,
  };

  const formattedDate = new Intl.DateTimeFormat("en-GB", optionsDate).format(
    date,
  );

  let formattedTime = new Intl.DateTimeFormat("en-GB", optionsTime).format(
    date,
  );
  formattedTime = formattedTime.replace(":", ".");

  return `${formattedDate} ${formattedTime.toLowerCase()}`;
};

export const handleAxiosError = (error: unknown) => {
  if (axios.isAxiosError(error)) {
    if (error.code === AxiosErrorCodes.Canceled) {
      console.error("Request was canceled");
      return;
    }
    toast.error(
      error.response?.data?.message || "An unexpected error occurred",
    );
  } else {
    toast.error("An unexpected error occurred");
  }
};

export const downloadFileFromResponse = (
  arrayBuffer: ArrayBuffer,
  fileName: string,
) => {
  if (typeof window !== "undefined" && arrayBuffer) {
    // Create a Blob from the arrayBuffer
    const blob = new Blob([arrayBuffer], { type: "application/pdf" });

    // Create a URL for the Blob
    const url = window.URL.createObjectURL(blob);

    // Create a temporary anchor element for triggering the download
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", fileName); // Set the filename for the downloaded file

    // Append the anchor to the document body and trigger the download
    document.body.appendChild(link);
    link.click();

    // Clean up by removing the anchor element and revoking the Blob URL
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }
};

export const downloadZipFromResponse = (blob: Blob, fileName?: string) => {
  if (typeof window === "undefined") return;

  // Create a temporary URL for the blob
  const url = window.URL.createObjectURL(blob);

  // Create a link element and trigger the download
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `${fileName ?? "leo-export"}.zip`);
  document.body.appendChild(link);
  link.click();

  // Clean up
  link.parentNode?.removeChild(link);
  window.URL.revokeObjectURL(url);
};

export const calculateUpdatedCredits = (
  creditsToDeduct: number,
  currentMonthlyCredits: number,
  currentLifetimeCredits: number,
) => {
  // First try to deduct from monthly credits
  const remainingMonthlyCredits = Math.max(
    0,
    currentMonthlyCredits - creditsToDeduct,
  );

  // If monthly credits weren't enough, deduct the rest from lifetime
  const deductFromLifetime = Math.max(
    0,
    creditsToDeduct - currentMonthlyCredits,
  );
  const remainingLifetimeCredits = Math.max(
    0,
    currentLifetimeCredits - deductFromLifetime,
  );

  return {
    monthly_credits: remainingMonthlyCredits,
    lifetime_credits: remainingLifetimeCredits,
  };
};

export const extractTextFromHtml = (html: string): string => {
  // Create a temporary div element
  const tempDiv = document.createElement("div");
  tempDiv.innerHTML = html;

  // Function to recursively extract text, handling special cases
  const walkNode = (node: Node): string => {
    // Handle text nodes
    if (node.nodeType === Node.TEXT_NODE) {
      return node.textContent?.trim() || "";
    }

    // Handle HTML table
    if (node instanceof HTMLTableElement) {
      const rows = Array.from(node.rows);
      return rows
        .map((row) => {
          const cells = Array.from(row.cells);
          return cells.map((cell) => cell.textContent?.trim()).join(" ");
        })
        .join("\n");
    }

    // Handle line breaks
    if (node instanceof HTMLBRElement) {
      return "\n";
    }

    // Recursively process child nodes
    let text = "";
    node.childNodes.forEach((child) => {
      text += walkNode(child);
    });

    return text;
  };

  // Extract text and clean up
  const text = walkNode(tempDiv)
    .replace(/\n\s*\n\s*\n/g, "\n\n") // Remove excess newlines
    .replace(/\s+/g, " ") // Normalize whitespace
    .trim();

  return text;
};

export const findTextSnippets = (
  text: string,
  searchTerm: string,
  contextWords: number = 10,
): string[] => {
  if (!text || !searchTerm) return [];

  // Split text into words
  const words = text.split(/\s+/);
  const matches: string[] = [];

  // Find all indices where the search term appears
  words.forEach((word, index) => {
    if (word.toLowerCase().includes(searchTerm.toLowerCase())) {
      // Calculate the context window
      const start = Math.max(0, index - Math.floor(contextWords / 2));
      const end = Math.min(words.length, start + contextWords);

      // Get the context and add to matches
      const snippet = words.slice(start, end).join(" ").trim();
      matches.push(snippet);
    }
  });

  return matches;
};
