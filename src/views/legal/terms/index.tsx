import { FunctionComponent, PropsWithChildren } from "react";
import { TermsAndCondition } from "@/data/legal";
import classNames from "classnames";

type Props = {};

export const TermsAndConditionView: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  return (
    <div
      className={classNames(
        "container",
        "mx-auto",
        "max-w-4xl",
        "px-4",
        "py-8",
      )}
    >
      <h1 className={classNames("mb-6", "text-3xl", "font-bold")}>
        Terms of Service
      </h1>
      <p className={classNames("mb-4")}>Effective Date: 1st December</p>

      {TermsAndCondition.map(({ title, content }, index) => (
        <section key={index} className={classNames("mb-8")}>
          <h2 className={classNames("mb-4", "text-2xl", "font-semibold")}>
            {title}
          </h2>
          {typeof content === "string" ? (
            <p
              className={classNames("mb-4")}
              dangerouslySetInnerHTML={{ __html: content }}
            />
          ) : (
            <>
              {content.text &&
                content.text
                  .split("\n\n")
                  .map((paragraph, index) => (
                    <p
                      key={index}
                      className={classNames("mb-4")}
                      dangerouslySetInnerHTML={{ __html: paragraph }}
                    />
                  ))}
              {content.items && (
                <ul
                  className={classNames(
                    "mb-4",
                    "list-disc",
                    "space-y-2",
                    "pl-6",
                  )}
                >
                  {content.items.map((item, index) => (
                    <li
                      key={index}
                      dangerouslySetInnerHTML={{ __html: item }}
                    />
                  ))}
                </ul>
              )}
            </>
          )}
        </section>
      ))}
    </div>
  );
};
