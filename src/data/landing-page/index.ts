import {
  CreditPricing,
  FAQ,
  Footer,
  Instruction,
  Pricing,
  SocialIcon,
  Usage,
} from "@/types/landing-page";
import { PricingCardType } from "@/shared/constants";
import Linkedin from "@/assets/icon/linkedin.svg";
import Facebook from "@/assets/icon/facebook.svg";
import Twitter from "@/assets/icon/twitter.svg";
import Instagram from "@/assets/icon/instagram.svg";
import Presentation from "@/assets/icon/presentation.svg";
import Folder from "@/assets/icon/folder.svg";
import Check from "@/assets/icon/check.svg";
import Users from "@/assets/icon/users.svg";
import Briefcase from "@/assets/icon/briefcase.svg";
import Note from "@/assets/icon/note.svg";
// import UploadManuscript from "@/assets/images/landing-page/upload-manuscript.png";
import UploadManuscript from "@/assets/images/landing-page/new/upload-your-document.png";
// import GetTranscript from "@/assets/images/landing-page/get-transcript.png";
import GetTranscript from "@/assets/images/landing-page/new/get-your-transcript.png";
// import ExportPopularFormat from "@/assets/images/landing-page/export-popular-format.png";
import ExportPopularFormat from "@/assets/images/landing-page/new/export-your-collection.png";

export const FAQs: FAQ[] = [
  {
    title: "Why should I choose Leo over alternative services?",
    description:
      "Leo uses the latest advancements in AI and machine learning technology, allowing us to provide a service that’s more accurate, affordable, and pleasant to use. Unlike other platforms, there’s no hard learning curve.",
  },
  {
    title: "Will Leo work for my documents?",
    description:
      "Leo’s transcription system is trained to work for books, newspapers, and other printed materials, as well as manuscripts written in cursive handwriting like secretary hand or Italic script. This includes the vast majority of English texts produced over the past half millennium, with the exception of manuscripts written in less common hands, such as those used in some clerical and legal contexts. Our model also works well for texts written in Latin, French, German, Spanish, and other major European languages. We’re hard at work improving our support for these languages, as well as older and non-European scripts.",
  },
  {
    title: "How do you store and use my data?",
    description:
      "Your data is stored securely and used solely to monitor and improve our transcription services. We prioritize your privacy and adhere to all applicable data protection regulations.",
  },
];

export const SocialIcons: SocialIcon[] = [
  // TODO: Add social icons when we have them
  // { src: Linkedin },
  // { src: Facebook },
  // { src: Twitter },
  // { src: Instagram },
];

export const FooterLinks: Footer[] = [
  {
    title: "Product",
    links: [
      { label: "How it works", src: "#how-it-works" },
      { label: "Features", src: "#feature" },
      { label: "Pricing", src: "#pricing" },
    ],
  },
  {
    title: "Help & support",
    links: [
      { label: "FAQ", src: "#faq" },
      { label: "Terms of service", src: "/legal/terms" },
      { label: "Privacy policy", src: "/legal/privacy" },
    ],
  },
];

export const Instructions: Instruction[] = [
  {
    title: "Upload your document",
    description:
      "Upload images of your documents, add metadata, and organize them into custom lists for streamlined management",
    image: UploadManuscript,
  },
  {
    title: "Get your transcript",
    description:
      "Leo’s cutting-edge machine learning technology delivers a quick and accurate transcription, even for unclear text or challenging handwriting",
    image: GetTranscript,
  },
  {
    title: "Manage or export your collection",
    description:
      "Store, edit, and search your transcribed documents within our intuitive hub, or export the data for use in other projects or applications",
    image: ExportPopularFormat,
  },
];

export const Pricings: Pricing[] = [
  {
    title: "Free",
    priceSection: { price: "$0" },
    buttonText: "Get started",
    features: ["Storage: 100 images", "10 free lifetime credits"],
    type: PricingCardType.Primary,
  },
  {
    title: "Standard",
    label: "Popular",
    priceSection: {
      price: "$15",
      title: "/month",
    },
    buttonText: "Get started",
    features: ["Storage: 10,000 images", "Monthly credits: 100"],
    type: PricingCardType.Popular,
  },
  {
    title: "Professional",
    priceSection: {
      price: "$120",
      title: "/month",
    },
    buttonText: "Get started",
    features: ["Storage: 100,000 images", "Monthly credits: 1,000"],
    type: PricingCardType.Primary,
  },
  {
    title: "Custom",
    priceSection: {
      price: "Flexible",
      title: "Tailored to your needs",
    },
    buttonText: "Contact us",
    features: ["Storage: custom", "Available for larger projects"],
    type: PricingCardType.Primary,
  },
];

export const Usages: Usage[] = [
  {
    src: Presentation,
    title: "Academic Research",
    description:
      "Researchers upload and transcribe manuscripts to organize literature reviews and research data\n",
  },
  {
    src: Folder,
    title: "Legal Document Management",
    description:
      "Lawyers store, transcribe, and categorize legal documents for different cases\n",
  },
  {
    src: Check,
    title: "Project Management",
    description:
      "Project managers track meeting notes and project documentation, transcribing and attaching them to specific projects",
  },
  {
    src: Users,
    title: "Genealogical Research",
    description:
      "Family historians digitize and transcribe old handwritten records, organizing them into family history projects",
  },
  {
    src: Briefcase,
    title: "Business Administration",
    description:
      "Business professionals transcribe meeting notes and invoices, organizing them by client or project for easy reference",
  },
  {
    src: Note,
    title: "Content Creation",
    description:
      "Writers and authors transcribe handwritten drafts and organize them by chapters or themes within their writing projects",
  },
];

export const CreditPricings: CreditPricing[] = [
  { credit: "100 credits", amount: "$20" },
  { credit: "500 credits", amount: "$80" },
  { credit: "1,000 credits", amount: "$150" },
];
