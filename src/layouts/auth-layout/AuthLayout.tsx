import { FunctionComponent, PropsWithChildren } from "react";
import classNames from "classnames";
import Image from "next/image";
import Logo from "@/assets/logo.png";
import { Button } from "@/components/ui/Button";
import { SignInButton, SignUpButton } from "@clerk/nextjs";

type Props = {
  isLogin: boolean;
};

export const AuthLayout: FunctionComponent<PropsWithChildren<Props>> = ({
  children,
  isLogin,
}) => {
  return (
    <div className={classNames("flex h-screen flex-col bg-primary p-3 md:p-6")}>
      <div
        className={classNames(
          "flex items-center justify-between border-b border-secondary py-1 pb-3 md:pb-6",
        )}
      >
        <Image src={Logo} alt="leo-logo" width={43} height={46} />
        <div className={classNames("flex items-center gap-3")}>
          <p className={classNames("text-sm text-muted")}>
            {isLogin ? "Don't have an account?" : "Already have an account?"}
          </p>
          {isLogin ? (
            <SignUpButton>
              <Button className={classNames("px-6")}>Sign Up</Button>
            </SignUpButton>
          ) : (
            <SignInButton>
              <Button className={classNames("px-6")}>Login</Button>
            </SignInButton>
          )}
        </div>
      </div>
      <div
        className={classNames(
          "flex h-full flex-col items-center justify-center",
        )}
      >
        {children}
      </div>
    </div>
  );
};
