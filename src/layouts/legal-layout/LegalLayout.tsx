import { FunctionComponent, PropsWithChildren } from "react";
import classNames from "classnames";
import Image from "next/image";
import Logo from "@/assets/logo.png";
import Link from "next/link";
import { ROUTES } from "@/shared/routes";

type Props = {};

export const LegalLayout: FunctionComponent<PropsWithChildren<Props>> = ({
  children,
}) => {
  return (
    <div className={classNames("flex flex-col p-3 md:p-5")}>
      <div
        className={classNames(
          "flex items-center justify-between rounded-xl border-b bg-primary px-5 py-3 md:px-10 md:py-6",
        )}
      >
        <Link href={ROUTES.landingPage}>
          <Image src={Logo} alt="leo-logo" width={43} height={46} />
        </Link>
      </div>
      {children}
    </div>
  );
};
