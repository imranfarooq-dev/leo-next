import { FunctionComponent, PropsWithChildren } from "react";
import classNames from "classnames";
import { FAQHeader } from "@/components/home/faq-section/FAQHeader";
import { FAQAccordion } from "@/components/home/faq-section/FAQAccordion";

type Props = {};

export const FAQSection: FunctionComponent<PropsWithChildren<Props>> = () => {
  return (
    <div
      id={"faq"}
      className={classNames(
        "grid grid-cols-1 gap-5 p-5 md:p-20 lg:grid-cols-2",
      )}
    >
      <FAQHeader />
      <FAQAccordion />
    </div>
  );
};
