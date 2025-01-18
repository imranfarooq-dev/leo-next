import { FunctionComponent, PropsWithChildren } from "react";
import classNames from "classnames";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import TextLogo from "@/assets/logo-text.svg";
import { FooterLinks, SocialIcons } from "@/data/landing-page";
import {
  Footer as FooterType,
  FooterLink,
  SocialIcon,
} from "@/types/landing-page";
import { SignInButton, SignUpButton, useUser } from "@clerk/nextjs";
import { ROUTES } from "@/shared/routes";

type Props = {};

export const Footer: FunctionComponent<PropsWithChildren<Props>> = () => {
  const { isSignedIn } = useUser();
  return (
    <div
      className={classNames(
        "flex flex-col border-t px-8 py-6 md:px-24 md:py-14",
      )}
    >
      <div
        className={classNames(
          "grid grid-cols-1 gap-6 border-b pb-5 md:grid-cols-6 md:gap-8 md:pb-10",
        )}
      >
        <div className={classNames("flex flex-col gap-4 md:col-span-3")}>
          <Image src={TextLogo} alt={"text-logo"} width={98} height={32} />
          <p className={classNames("mt-2 text-muted")}>
            Leo: Revolutionizing Document Storage and Transcription with AI and
            Ease
          </p>
          <div className={classNames("flex gap-2")}>
            {SocialIcons.map((icon: SocialIcon, index: number) => (
              <Image
                key={index}
                src={icon.src}
                alt={"social-icon"}
                width={24}
                height={24}
                className={classNames("m-2")}
              />
            ))}
          </div>
          <div></div>
        </div>
        {FooterLinks.map((footerLink: FooterType) => (
          <div
            key={footerLink.title}
            className={classNames("flex flex-col gap-3 md:gap-4")}
          >
            <p className={classNames("font-semibold")}>{footerLink.title}</p>
            {footerLink.links.map((link: FooterLink) => (
              <Link
                key={link.label}
                className={classNames("text-muted")}
                href={link.src}
              >
                {link.label}
              </Link>
            ))}
          </div>
        ))}
        <div className={classNames("flex flex-col gap-4")}>
          {!isSignedIn ? (
            <SignUpButton>
              <Button className={classNames("px-6")}>Get Started</Button>
            </SignUpButton>
          ) : (
            <Link
              className={classNames(
                "rounded-lg bg-orange p-3 px-6 text-center text-white hover:bg-opacity-90 disabled:cursor-not-allowed disabled:bg-border disabled:text-muted-foreground lg:flex",
              )}
              href={ROUTES.dashboard}
            >
              Get Started
            </Link>
          )}
          {!isSignedIn ? (
            <SignInButton>
              <Button variant={"outline"}>Log In</Button>
            </SignInButton>
          ) : (
            <Link
              className={classNames(
                "rounded-lg border p-3 px-6 text-center font-bold hover:bg-light-accent hover:bg-white/10 disabled:cursor-not-allowed disabled:border-border-secondary disabled:bg-muted-accent disabled:text-muted-foreground",
              )}
              href={ROUTES.dashboard}
            >
              Log In
            </Link>
          )}
        </div>
      </div>
      <div
        className={classNames(
          "flex items-center justify-center pt-5 text-sm text-muted md:pt-10",
        )}
      >
        <p>© 2024 Leo App Ltd. All rights reserved</p>
      </div>
    </div>
  );
};
