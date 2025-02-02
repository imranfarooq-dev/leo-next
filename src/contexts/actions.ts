export enum DocumentAction {
  SetDocument = "SetDocument",
  SetShowDocumentMetadata = "SetShowDocumentMetadata",
  SetShowAddDocumentModal = "SetShowAddDocumentModal",
  SetShowAddImageDocumentModal = "SetShowAddImageDocumentModal",
  SetAddDocument = "SetAddDocument",
  SetAddImageDocument = "SetAddImageDocument",
  SetSelectedImage = "SetSelectedImage",
  UpdateDocumentMetadata = "UpdateDocumentMetadata",
  ResetAddDocument = "ResetAddDocument",
  ResetAddImageDocument = "ResetAddImageDocument",
}

export enum EditorAction {
  SetEditorMode = "SetEditorMode",
}

export enum TableAction {
  SetSelectedDocuments = "SetSelectedDocuments",
  SetPagination = "SetPagination",
  SetDocumentCount = "SetDocumentCount",
  ResetTable = "ResetTable",
}
export enum ListAction {
  SetLists = "SetLists",
  SetSelectedList = "SetSelectedList",
}

export enum SubscriptionAction {
  SetSubscription = "SetSubscription",
  SetCredits = "SetCredits",
  SetNumberOfImages = "SetNumberOfImages",
  SetCreditsWarningModal = "SetCreditsWarningModal",
  SetStorageWarningModal = "SetStorageWarningModal",
  SetInitialPricingModal = "SetInitialPricingModal",
  SetPricingModal = "SetPricingModal",
  SetNoCreditAlert = "SetNoCreditAlert",
}

export enum SearchAction {
  SetLoading = "SetLoading",
  SetSearchValue = "SetSearchValue",
  SetSearchResults = "SetSearchResults",
  SetSearchMode = "SetSearchMode",
  SetSelectedDocument = "SetSelectedDocument",
  ResetSearch = "ResetSearch",
}
