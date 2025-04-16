const backendURL = process.env.NEXT_PUBLIC_BACKEND_ENDPOINT;

// Backend Paths
const USER_PATH = `${backendURL}/user`;
const LIST_PATH = `${backendURL}/list`;
const DOCUMENT_PATH = `${backendURL}/document`;
const LISTS_DOCUMENTS_PATH = `${backendURL}/lists-documents`;
const IMAGE_PATH = `${backendURL}/image`;
const TRANSCRIPTION_PATH = `${backendURL}/transcription`;
const NOTE_PATH = `${backendURL}/note`;
const GOTENBERG_PATH = `${backendURL}/gotenberg`;
const SEARCH_PATH = `${backendURL}/search`;
const SUBSCRIPTION_PATH = `${backendURL}/subscription`;

// Backend Routes
export const APIS = {
  user: {
    fetchUser: USER_PATH,
  },
  list: {
    createListAndNestedList: LIST_PATH,
    fetchList: LIST_PATH,
    updateList: (id: string) => `${LIST_PATH}/${id}`,
    updateListOrder: `${LIST_PATH}/update-order`,
    deleteList: (id: string) => `${LIST_PATH}/${id}`,
  },
  document: {
    fetchDocument: DOCUMENT_PATH,
    fetchDocumentById: (id: string) => `${DOCUMENT_PATH}/full/${id}`,
    fetchDocumentSummaryById: (id: string) => `${DOCUMENT_PATH}/summary/${id}`,
    updateDocument: (id: string) => `${DOCUMENT_PATH}/${id}`,
    deleteDocument: (id: string) => `${DOCUMENT_PATH}/${id}`,
    createDocument: DOCUMENT_PATH,
  },
  listsDocuments: {
    fetchDocumentLists: (documentId: string) =>
      `${LISTS_DOCUMENTS_PATH}/lists/${documentId}`,
    fetchUserDocumentsByList: (listId: string) =>
      `${LISTS_DOCUMENTS_PATH}/${listId}`,
    updateDocumentLists: (documentId: string) =>
      `${LISTS_DOCUMENTS_PATH}/${documentId}`,
  },
  image: {
    createImages: IMAGE_PATH,
    uploadImageFile: (imageId: string) => `${IMAGE_PATH}/${imageId}/upload`,
    fetchImageById: (id: string) => `${IMAGE_PATH}/${id}`,
    updateImage: (id: string) => `${IMAGE_PATH}/${id}`,
    deleteImageFromDocument: (id: string) => `${IMAGE_PATH}/${id}`,
    updateImageOrder: (documentId: string) =>
      `${IMAGE_PATH}/update-order/${documentId}`,
  },
  transcription: {
    fetchTranscription: (imageId: string) => `${TRANSCRIPTION_PATH}/${imageId}`,
    createOrUpdateTranscription: (imageId: string) =>
      `${TRANSCRIPTION_PATH}/${imageId}`,
    transcribe: `${TRANSCRIPTION_PATH}/ai`,
    status: `${TRANSCRIPTION_PATH}/status`,
    fetchTranscribableImages: `${TRANSCRIPTION_PATH}/transcribable`,
    jobStatuses: `${TRANSCRIPTION_PATH}/jobs`,
  },
  note: {
    createOrUpdateNote: (imageId: string) => `${NOTE_PATH}/${imageId}`,
  },
  gotenberg: {
    exportImage: (imageId: string) => `${GOTENBERG_PATH}/${imageId}`,
    exportDocuments: `${GOTENBERG_PATH}/document/export`,
    exportImages: `${GOTENBERG_PATH}/images/export`,
  },
  search: {
    searchDocumentAndList: SEARCH_PATH,
  },
  subscription: {
    createCheckoutSession: `${SUBSCRIPTION_PATH}/checkout-session`,
    fetchPriceList: `${SUBSCRIPTION_PATH}/pricings`,
    cancelSubscription: `${SUBSCRIPTION_PATH}/cancel`,
    fetchCreditAndSubscriptionStatus: `${SUBSCRIPTION_PATH}/status`,
    fetchPaymentMethod: `${SUBSCRIPTION_PATH}/payment-method`,
    fetchInvoiceList: `${SUBSCRIPTION_PATH}/invoice`,
    selectFreePlan: `${SUBSCRIPTION_PATH}/free-plan`,
    changeSubscriptionPlan: `${SUBSCRIPTION_PATH}/change-plan`,
    resumeSubscription: `${SUBSCRIPTION_PATH}/resume`,
  },
};

// Frontend Routes
export const ROUTES = {
  landingPage: "/",
  dashboard: "/dashboard",
  document: "/document",
  search: "/search",
};
