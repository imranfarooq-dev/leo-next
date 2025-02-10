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
    title: "Why the name Leo?",
    description:
      'Leo, our namesake mascot, after the Latin word for lion, symbolizes strength, dependability, and insight. It’s also short for paleography, the study of deciphering historical manuscripts, derived from the Greek roots <i>palaiós</i> (old) <i>gráphein</i> (to write). And in Spanish, <i>leo</i> means "I read," aligning with our mission to help you interpret the past with ease.',
  },
  {
    title: "Who’s behind Leo?",
    description:
      "A team of two co-founders are behind Leo. Jon Cooper holds a BA in History and an MSc in the History and Philosophy of Science from Cambridge, where he developed an interest in early modern Britain and its empire. He is currently a PhD candidate at Stanford, writing a dissertation that reinterprets the rise of economic theory in the early seventeenth century through the lens of monetary history. Jack Weston holds a Master's in Physics from Oxford and a PhD in Physics from Cambridge. His doctoral research focused on developing novel machine learning methods for interpreting particle physics data. He is also formerly the co-founder and Chief Technology Officer of an AI biotechnology startup. Jon and Jack met at Cambridge and came up with the idea of collaborating on Leo at the Mill Road Winter Fair in December 2022.",
  },
  {
    title: "How does Leo work?",
    description:
      'Leo is powered by a state-of-the-art AI model built on Transformer technology, the same architecture as general-purpose language models like ChatGPT and Claude, but fine-tuned to accurately extract text from images of historical documents. It runs as a program on a special computer called a GPU (Graphics Processing Unit), which interprets the input that the user uploads as generalized statistical data before sending meaningful text back to their computer. Guided by vast amounts of training data, it breaks down the image of a document into numerical patterns, recognizing relationships between different parts of the text. The key mechanism that enables this is called attention—specifically, "self-attention." For instance, a human reader might read a challenging manuscript by using context from the surrounding words to infer what an unclear letter or word should be. Transformers do something similar, mathematically weighing how important each part of the text is in relation to the rest. The final output is the model’s best estimate of what was written. Through repeated refinement, it will learn to recognize patterns more effectively and so improve its accuracy over time.',
  },

  {
    title: "Why should I choose Leo over alternative services?",
    description:
      "Leo uses the latest advancements in AI and machine learning technology to provide a service that’s more accurate, affordable, and intuitive to use than alternatives. In contrast to other platforms, it delivers remarkably accurate results without requiring users to train their own custom models.",
  },
  {
    title: "Will Leo work for my documents?",
    description:
      "Leo is trained to work for books, newspapers, and other printed materials, as well as manuscripts written in handwriting such as secretary or cursive hand. This includes the vast majority of English texts produced over the past half millennium, with the exception of manuscripts written in less common hands, such as those used in some clerical and legal contexts. Our model also works very well for texts written in Latin, French, German, Spanish, and other major European languages. We’re hard at work improving our support for these languages, as well as older and non-Latin scripts.",
  },
  {
    title: "How do you store and use my data?",
    description:
      "Your data is stored securely and used solely to monitor and improve the performance of our transcription services. We prioritize your privacy and adhere to all applicable data protection regulations. We will never sell your data to third parties (including to advertisers, data brokers, or anybody else) nor share data with external parties unless you explicitly authorize it or we are required by law. In addition, we collect and process all personal information in adherence to both the UK and EU General Data Protection Regulation (GDPR) standards.",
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
