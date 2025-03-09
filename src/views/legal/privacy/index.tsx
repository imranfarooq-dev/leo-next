import { FunctionComponent, PropsWithChildren } from "react";
import { PrivacyPolicy, TermsAndConditions } from "@/data/legal";
import classNames from "classnames";

type Props = {};

export const PrivacyPolicyView: FunctionComponent<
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
        Privacy Policy
      </h1>
      <p className={classNames("mb-4", "prose", "prose-slate", "max-w-none")}>
        Effective date: 10/March/2025
      </p>

      {PrivacyPolicy.map(({ title, content }, index) => (
        <section key={index} className={classNames("mb-8")}>
          <h2 className={classNames("mb-4", "text-2xl", "font-semibold")}>
            {title}
          </h2>
          <div
            className={classNames("prose", "prose-slate", "max-w-none")}
            dangerouslySetInnerHTML={{ __html: content }}
          />
        </section>
      ))}
    </div>
  );
};
