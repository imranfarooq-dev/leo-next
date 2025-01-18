import { FunctionComponent, PropsWithChildren } from "react";
import classNames from "classnames";
import { FeatureHeader } from "@/components/home/feature-section/FeatureHeader";
import { OrganizeFeature } from "@/components/home/feature-section/OrganizeFeature";
import { ManuscriptFeature } from "@/components/home/feature-section/ManuscriptFeature";
import { AIFeature } from "@/components/home/feature-section/AIFeature";

type Props = {};

export const FeatureSection: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  return (
    <div id={"feature"} className={classNames("flex flex-col")}>
      <FeatureHeader />
      <OrganizeFeature />
      <ManuscriptFeature />
      <AIFeature />
    </div>
  );
};
