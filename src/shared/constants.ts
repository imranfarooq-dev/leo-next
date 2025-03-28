import { CardBrand } from "@stripe/stripe-js";

export const MAX_IMAGE_UPLOAD_LIMIT: number = 1000;
export const MAX_IMAGE_ZOOM_LIMIT: number = 100;
export const MIN_IMAGE_ZOOM_LIMIT: number = 0.5;
export const CONTACT_EMAIL: string = "support@tryleo.ai";
export const TRANSCRIBE_COST: number = 1;

export const FontSizes = [
  { label: "Normal", value: null },
  { label: "Large", value: "16px" },
  { label: "Extra Large", value: "18px" },
];

export const FreePlan = {
  monthly_credits: 0,
  lifetime_credits: 10,
  storage_limit: 100,
};

export const LocalStorageKey = {
  ExpandedList: "ExpandedList",
  DrawerPanel: "DrawerPanel",
  EditorPanel: "EditorPanel",
  DashboardSidebar: "DashboardSidebar",
  MetaDataDrawer: "MetaDataDrawer",
  DocumentMetaData: "DocumentMetaData",
  DocumentColumnSize: "DocumentColumnSize",
};

export const CardBrandIcon: Record<CardBrand, string> = {
  visa: "https://js.stripe.com/v3/fingerprinted/img/visa-729c05c240c4bdb47b03ac81d9945bfe.svg",
  mastercard:
    "https://js.stripe.com/v3/fingerprinted/img/mastercard-4d8844094130711885b5e41b28c9848f.svg",
  amex: "https://js.stripe.com/v3/fingerprinted/img/amex-a49b82f46c5cd6b98a684eb6d8c4910c.svg",
  discover:
    "https://js.stripe.com/v3/fingerprinted/img/discover-ac52cd46f89fa40a29a0bfb954e33173.svg",
  jcb: "https://js.stripe.com/v3/fingerprinted/img/jcb-271fd06e6e7a2c52692ffa91a95fb64f.svg",
  diners:
    "https://js.stripe.com/v3/fingerprinted/img/diners-fbcbd3360f8e3f629cdaa80e93abdb8b.svg",
  unionpay:
    "https://js.stripe.com/v3/fingerprinted/img/unionpay-8a10aefc7295216c338ba4e1224627a1.svg",
  eftpos_au:
    "https://js.stripe.com/v3/fingerprinted/img/unknown-e376167a09bd899f02f3d21eda1592bd.svg",
  unknown:
    "https://js.stripe.com/v3/fingerprinted/img/unknown-e376167a09bd899f02f3d21eda1592bd.svg",
} as const;

export enum AxiosErrorCodes {
  Canceled = "ERR_CANCELED",
}

export enum PricingCardType {
  Default = "Default",
  Popular = "Popular",
  Primary = "Primary",
}

export enum AddDocumentStage {
  UploadImage = "UploadImage",
  DocumentDetail = "DocumentDetail",
  Confirmation = "Confirmation",
}

export enum AddImageDocumentStage {
  UploadImage = "UploadImage",
  Confirmation = "Confirmation",
}

export enum DashboardLayoutPage {
  Dashboard = "Dashboard",
  Search = "Search",
  Transcription = "Transcription",
}

export enum TranscriptionStatus {
  Draft = "draft",
  Transcribed = "transcribed",
  Finalised = "finalised",
}

export enum EditorMode {
  Transcript = "Transcript",
  Note = "Note",
}

export enum StripeCheckoutMode {
  Subscription = "subscription",
  Payment = "payment",
}

export enum SubscriptionInterval {
  Month = "month",
  Year = "year",
}

export enum TranscriptionJobStatus {
  InProgress = "IN_PROGRESS",
  Completed = "COMPLETED",
  Failed = "FAILED",
}

export enum ImageStatus {
  AwaitingImage = "AWAITING_IMAGE",
  Complete = "COMPLETE",
}

export enum SearchMode {
  Item = "item",
  Transcript = "transcript",
  Note = "note",
}
