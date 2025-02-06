import {
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  useState,
} from "react";
import Image from "next/image";
import Link from "next/link";
import classNames from "classnames";
import { NavLinks } from "@/layouts/navigation/navigation";
import { Button } from "@/components/ui/Button";
import { Navigation } from "@/types/landing-page/navigation";
import Logo from "@/assets/logo-text.svg";
import Cross from "@/assets/icon/cross.svg";
import Menu from "@/assets/icon/menu.svg";
import { SignInButton, SignUpButton, useUser } from "@clerk/nextjs";
import { ROUTES } from "@/shared/routes";

type Props = {};

export const NavBar: FunctionComponent<PropsWithChildren<Props>> = () => {
  const [isMobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  const { isSignedIn } = useUser();

  const handleToggleMenu = useCallback(() => {
    setMobileMenuOpen((prev) => !prev);
  }, []);

  return (
    <nav
      className={classNames(
        "relative border-b border-secondary bg-transparent pb-6",
        {
          "flex h-full flex-col": isMobileMenuOpen,
        },
      )}
    >
      <div className={classNames("relative flex items-center justify-between")}>
        <div className={classNames("flex items-center gap-11")}>
          <Image src={Logo} alt="leo-logo" height={32} />
          <div className={classNames("hidden items-center space-x-8 lg:flex")}>
            {NavLinks.map((nav: Navigation) => (
              <Link
                key={nav.link}
                href={nav.link}
                className={classNames("text-white")}
              >
                {nav.label}
              </Link>
            ))}
          </div>
        </div>
        <div className={classNames("flex items-center gap-6")}>
          {!isSignedIn ? (
            <SignInButton>
              <Button
                variant={"outline"}
                className={classNames(
                  "hidden px-6 text-white hover:bg-white/10 lg:flex",
                )}
              >
                Sign in
              </Button>
            </SignInButton>
          ) : (
            <Link
              className={classNames(
                "hidden rounded-lg border p-3 px-6 font-bold text-white hover:bg-light-accent hover:bg-white/10 disabled:cursor-not-allowed disabled:border-border-secondary disabled:bg-muted-accent disabled:text-muted-foreground lg:flex",
              )}
              href={ROUTES.dashboard}
            >
              Sign in
            </Link>
          )}
          {!isSignedIn ? (
            <SignUpButton>
              <Button
                type="button"
                className={classNames("hidden px-6 lg:flex")}
              >
                Get started
              </Button>
            </SignUpButton>
          ) : (
            <Link
              className={classNames(
                "hidden rounded-lg bg-orange p-3 px-6 text-white hover:bg-opacity-90 disabled:cursor-not-allowed disabled:bg-border disabled:text-muted-foreground lg:flex",
              )}
              href={ROUTES.dashboard}
            >
              Get started
            </Link>
          )}
          <Button
            variant={"outline"}
            onClick={handleToggleMenu}
            type="button"
            className={classNames("flex lg:hidden")}
          >
            <Image
              src={isMobileMenuOpen ? Cross : Menu}
              alt={"toggle-menu"}
              width={24}
              height={24}
              unoptimized={true}
            />
          </Button>
        </div>
      </div>

      {/* Mobile menu */}
      {isMobileMenuOpen && (
        <div
          className={classNames(
            "fixed left-0 top-0 z-50 h-screen w-full bg-white p-3 pb-0 md:p-5 md:pb-0",
          )}
        >
          <div
            className={classNames(
              "flex h-full flex-col justify-between rounded-t-xl bg-primary px-5 py-6 lg:hidden",
            )}
          >
            <div className={classNames("flex flex-col gap-10")}>
              <div className={classNames("flex flex-row justify-between")}>
                <Image src={Logo} alt="leo-logo" height={32} />
                <Button
                  variant={"outline"}
                  onClick={handleToggleMenu}
                  type="button"
                  className={classNames("flex lg:hidden")}
                >
                  <Image
                    src={Cross}
                    alt={"toggle-menu"}
                    width={24}
                    height={24}
                    unoptimized={true}
                  />
                </Button>
              </div>
              <div className={classNames("flex flex-col space-y-8")}>
                {NavLinks.map((nav: Navigation) => (
                  <Link
                    key={nav.link}
                    href={nav.link}
                    className={classNames("text-white")}
                    onClick={handleToggleMenu}
                  >
                    {nav.label}
                  </Link>
                ))}
              </div>
            </div>
            <div className={classNames("flex flex-col gap-4")}>
              {!isSignedIn ? (
                <SignInButton>
                  <Button
                    variant={"outline"}
                    className={classNames("px-6 text-white hover:bg-white/10")}
                  >
                    Sign in
                  </Button>
                </SignInButton>
              ) : (
                <Link
                  className={classNames(
                    "rounded-lg border p-3 px-6 text-center font-bold text-white hover:bg-light-accent hover:bg-white/10 disabled:cursor-not-allowed disabled:border-border-secondary disabled:bg-muted-accent disabled:text-muted-foreground lg:flex",
                  )}
                  href={ROUTES.dashboard}
                >
                  Sign in
                </Link>
              )}
              {!isSignedIn ? (
                <SignUpButton>
                  <Button className={classNames("px-6")}>Get started</Button>
                </SignUpButton>
              ) : (
                <Link
                  className={classNames(
                    "rounded-lg bg-orange p-3 px-6 text-center text-white hover:bg-opacity-90 disabled:cursor-not-allowed disabled:bg-border disabled:text-muted-foreground lg:flex",
                  )}
                  href={ROUTES.dashboard}
                >
                  Get started
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};
