import { PricingCardType } from "@/shared/constants";
import { StaticImageData } from "next/image";

export type Instruction = {
  title: string;
  description: string;
  image: StaticImageData;
};

export type Usage = {
  src: string;
  title: string;
  description: string;
};

export type Pricing = {
  type: PricingCardType;
  title: string;
  label?: string;
  priceSection?: { price: string; title?: string; description?: string };
  textSection?: string;
  buttonText: string;
  features: string[];
};

export type FAQ = {
  title: string;
  description: string;
};

export type SocialIcon = {
  src: string;
};

export type FooterLink = {
  label: string;
  src: string;
};

export type Footer = {
  title: string;
  links: FooterLink[];
};

export type CreditPricing = {
  credit: string;
  amount: string;
};
