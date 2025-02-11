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

export enum SearchAction {
  SetLoading = "SetLoading",
  SetSearchValue = "SetSearchValue",
  SetSearchResults = "SetSearchResults",
  SetSearchMode = "SetSearchMode",
  SetSelectedDocument = "SetSelectedDocument",
  ResetSearch = "ResetSearch",
}
