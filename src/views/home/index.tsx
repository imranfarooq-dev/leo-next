import { FunctionComponent, PropsWithChildren } from "react";
import classNames from "classnames";
import { HeroSection } from "@/components/home/hero-section";
import { HowItWorkSection } from "@/components/home/how-it-work-section";
import { FeatureSection } from "@/components/home/feature-section";
import { HowCanUseSection } from "@/components/home/how-can-use-section";
import { PricingSection } from "@/components/home/pricing-section";
import { FAQSection } from "@/components/home/faq-section";
import { MarketingSection } from "@/components/home/marketing-section";

type Props = {};

export const HomeView: FunctionComponent<PropsWithChildren<Props>> = () => {
  return (
    <div className={classNames("h-full overflow-y-auto")}>
      <HeroSection />
      <HowItWorkSection />
      <FeatureSection />
      <HowCanUseSection />
      <PricingSection />
      <FAQSection />
      <MarketingSection />
    </div>
  );
};
