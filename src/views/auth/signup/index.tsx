import { SignUp } from "@clerk/nextjs";
import { FunctionComponent, PropsWithChildren } from "react";

type Props = {};

export const SignUpView: FunctionComponent<PropsWithChildren<Props>> = () => {
  return <SignUp />;
};
