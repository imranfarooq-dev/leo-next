import { SignIn } from "@clerk/nextjs";
import { FunctionComponent, PropsWithChildren } from "react";

type Props = {};

export const SignInView: FunctionComponent<PropsWithChildren<Props>> = () => {
  return <SignIn />;
};
