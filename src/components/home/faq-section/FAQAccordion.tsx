import {
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  useState,
} from "react";
import classNames from "classnames";
import { FAQs } from "@/data/landing-page";
import { FAQ } from "@/types/landing-page";
import { Accordion } from "@/components/ui/Accordion";

type Props = {};

export const FAQAccordion: FunctionComponent<PropsWithChildren<Props>> = () => {
  const [activeAccordion, setActiveAccordion] = useState<string | null>(null);

  const handleAccordion = useCallback(
    (value: string) => {
      if (value !== activeAccordion) {
        setActiveAccordion(value);
        return;
      }
      setActiveAccordion(null);
    },
    [activeAccordion],
  );

  return (
    <div className={classNames("flex flex-col gap-4")}>
      {FAQs.map((faq: FAQ, index: number) => (
        <Accordion
          key={`${faq.title}-${index}`}
          id={`${faq.title}-${index}`}
          title={faq.title}
          isActive={activeAccordion === `${faq.title}-${index}`}
          handleToggleAccordion={handleAccordion}
        >
          <div
            className="prose"
            dangerouslySetInnerHTML={{ __html: faq.description }}
          />
        </Accordion>
      ))}
    </div>
  );
};
