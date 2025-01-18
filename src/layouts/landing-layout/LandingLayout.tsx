import { FunctionComponent, PropsWithChildren } from "react";
import classNames from "classnames";
import { Footer } from "@/components/layout/footer";

type Props = {};

export const LandingLayout: FunctionComponent<PropsWithChildren<Props>> = ({
  children,
}) => {
  return (
    <div>
      <div className={classNames("flex h-full flex-col bg-white p-3 md:p-5")}>
        {children}
      </div>
      <Footer />
    </div>
  );
};
