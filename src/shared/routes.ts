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
    updateList: (id: number | string) => `${LIST_PATH}/${id}`,
    updateListOrder: `${LIST_PATH}/update-order`,
    deleteList: (id: number | string) => `${LIST_PATH}/${id}`,
  },
  document: {
    fetchDocument: DOCUMENT_PATH,
    fetchDocumentById: (id: number | string) => `${DOCUMENT_PATH}/${id}`,
    updateDocument: (id: number | string) => `${DOCUMENT_PATH}/${id}`,
    deleteDocument: (id: number | string) => `${DOCUMENT_PATH}/${id}`,
    createDocument: DOCUMENT_PATH,
  },
  listsDocuments: {
    fetchDocumentLists: `${LISTS_DOCUMENTS_PATH}/lists`,
    fetchUserDocumentsByList: LISTS_DOCUMENTS_PATH,
    updateDocumentLists: LISTS_DOCUMENTS_PATH,
  },
  image: {
    addImageToDocument: IMAGE_PATH,
    updateImage: IMAGE_PATH,
    deleteImageFromDocument: IMAGE_PATH,
    updateImageOrder: `${IMAGE_PATH}/update-order`,
  },
  transcription: {
    createOrUpdateTranscription: TRANSCRIPTION_PATH,
    bulkUpdateDocumentTranscription: `${TRANSCRIPTION_PATH}/bulkUpdate`,
    transcribeImage: `${TRANSCRIPTION_PATH}/ai`,
  },
  note: {
    createOrUpdateNote: NOTE_PATH,
  },
  gotenberg: {
    exportImage: (imageId: string | number) => `${GOTENBERG_PATH}/${imageId}`,
    exportDocuments: `${GOTENBERG_PATH}/document/export`,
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
  },
};

// Frontend Routes
export const ROUTES = {
  landingPage: "/",
  dashboard: "/dashboard",
  document: "/document",
  search: "/search",
};
