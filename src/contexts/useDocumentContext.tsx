import {
  createContext,
  Dispatch,
  FunctionComponent,
  PropsWithChildren,
  useContext,
  useReducer,
} from "react";
import { DocumentAction } from "@/contexts/actions";
import { AddDocumentStage, AddImageDocumentStage } from "@/shared/constants";
import { AddDocument, AddDocumentImage, Document } from "@/types/dashboard";
import { Image } from "@/types/dashboard/image";

type DocumentState = {
  documents: Document[];
  showDocumentMetadata: Document | null;
  showAddDocumentModal: boolean;
  showAddImageDocumentModal: boolean;
  addDocument: AddDocument;
  addImageDocument: AddDocumentImage;
  selectedImage: Image | null;
};

type DocumentContextValue = {
  state: DocumentState;
  dispatch: Dispatch<Action>;
};

type Action =
  | { type: DocumentAction.SetDocument; payload: Document[] }
  | { type: DocumentAction.SetShowDocumentMetadata; payload: Document | null }
  | { type: DocumentAction.SetShowAddDocumentModal; payload: boolean }
  | { type: DocumentAction.SetAddDocument; payload: AddDocument }
  | { type: DocumentAction.SetShowAddImageDocumentModal; payload: boolean }
  | { type: DocumentAction.SetAddImageDocument; payload: AddDocumentImage }
  | { type: DocumentAction.SetSelectedImage; payload: Image | null }
  | {
      type: DocumentAction.UpdateDocumentMetadata;
      payload: {
        documents: Document[];
        selectedImage: Image | null;
        showDocumentMetadata: Document | null;
      };
    }
  | { type: DocumentAction.ResetAddDocument }
  | { type: DocumentAction.ResetAddImageDocument };

const defaultValue: DocumentState = {
  documents: [],
  showDocumentMetadata: null,
  showAddDocumentModal: false,
  showAddImageDocumentModal: false,
  addDocument: {
    images: [],
    selectedImages: new Map(),
    selectedLists: [] as number[],
    modalStage: AddDocumentStage.UploadImage,
    documentDetail: {
      document_name: "",
      creator_name: "",
      date: "",
      rights: "",
    },
    additionalDocumentDetail: {
      archive: "",
      collection: "",
      box: "",
      folder: "",
      identifier: "",
    },
  },
  addImageDocument: {
    images: [],
    selectedImages: new Map(),
    modalStage: AddImageDocumentStage.UploadImage,
    selectedDocument: {} as Document,
  },
  selectedImage: null,
};

export const DocumentContext = createContext<DocumentContextValue>({
  state: defaultValue,
  dispatch: () => null,
});

export const DocumentReducer = (
  state: DocumentState,
  action: Action,
): DocumentState => {
  switch (action.type) {
    case DocumentAction.SetDocument:
      return { ...state, documents: action.payload };
    case DocumentAction.SetShowDocumentMetadata:
      return { ...state, showDocumentMetadata: action.payload };
    case DocumentAction.SetShowAddDocumentModal:
      return { ...state, showAddDocumentModal: action.payload };
    case DocumentAction.SetShowAddImageDocumentModal:
      return { ...state, showAddImageDocumentModal: action.payload };
    case DocumentAction.SetAddDocument:
      return { ...state, addDocument: action.payload };
    case DocumentAction.SetAddImageDocument:
      return { ...state, addImageDocument: action.payload };
    case DocumentAction.ResetAddDocument:
      return {
        ...state,
        addDocument: { ...defaultValue.addDocument, selectedImages: new Map() },
      };
    case DocumentAction.ResetAddImageDocument:
      return {
        ...state,
        addImageDocument: {
          ...defaultValue.addImageDocument,
          selectedImages: new Map(),
        },
      };
    case DocumentAction.SetSelectedImage:
      return { ...state, selectedImage: action.payload };
    case DocumentAction.UpdateDocumentMetadata:
      return {
        ...state,
        documents: action.payload.documents,
        selectedImage: action.payload.selectedImage,
        showDocumentMetadata: action.payload.showDocumentMetadata,
      };
    default:
      return state;
  }
};

export const DocumentProvider: FunctionComponent<PropsWithChildren> = ({
  children,
}) => {
  const [state, dispatch] = useReducer(DocumentReducer, defaultValue);
  return (
    <DocumentContext.Provider value={{ state, dispatch }}>
      {children}
    </DocumentContext.Provider>
  );
};

export const useDocumentContext = (): DocumentContextValue => {
  const safeContext = useContext(DocumentContext);
  if (!safeContext) {
    throw new Error(
      "useDocumentContext must be used within a DocumentProvider",
    );
  }

  return safeContext;
};
