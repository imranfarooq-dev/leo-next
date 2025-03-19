import { FunctionComponent, PropsWithChildren } from "react";
import classNames from "classnames";
import Image from "next/image";
import LogoText from "@/assets/logo-text.svg";
import ChevronLeft from "@/assets/icon/chevron-left.svg";
import VerticalMove from "@/assets/icon/vertical-move.svg";
import { AddDocumentButton } from "@/layouts/dashboard-layout/AddDocumentButton";
import { DashboardLayoutPage, LocalStorageKey } from "@/shared/constants";
import Link from "next/link";
import { ROUTES } from "@/shared/routes";
import { ListSection } from "@/components/dashboard/list-section";
import { CustomUserButton } from "@/components/common/custom-user-button";
import { AllDocumentButton } from "@/layouts/dashboard-layout/AllDocumentButton";
import { SearchInput } from "@/layouts/dashboard-layout/search";
import { DashboardModal } from "@/layouts/dashboard-layout/modal";
import { useResizable } from "@/hooks/useResizable";
import { useAuth } from "@clerk/nextjs";
import { Loader } from "@/components/ui/loader";
import { useEffect, useState } from "react";
import { MobileWarningModal } from "@/components/common/modal/mobile-warning-modal";
import { useSubscriptionStore } from "@/stores/useSubscriptionStore";
import { VersionDisplay } from "@/components/dashboard/version-display";
import { useRouter } from "next/router";
import { useSearchStore } from "@/stores/useSearchStore";

type Props = {
  page: DashboardLayoutPage;
  position?: "left" | "right";
};

export const DashboardLayout: FunctionComponent<PropsWithChildren<Props>> = ({
  children,
  page,
  position = "left",
}) => {
  const { getToken } = useAuth();
  const { fetchSubscriptionData } = useSubscriptionStore();
  const [isInitialFetchDone, setIsInitialFetchDone] = useState(false);
  const router = useRouter();
  const {
    resultsDocumentAndList,
    resultsTranscript,
    resultsNote,
    wasSearchPageVisited,
  } = useSearchStore();

  useEffect(() => {
    const controller = new AbortController();
    let isMounted = true;

    const fetchData = async () => {
      let retryCount = 0;
      const maxRetries = 10;
      const retryDelay = 500;

      while (retryCount < maxRetries && isMounted) {
        try {
          const token = await getToken();
          if (!token) {
            retryCount++;
            await new Promise((resolve) => setTimeout(resolve, retryDelay));
            continue;
          }

          const success = await fetchSubscriptionData(token, controller.signal);

          if (success && isMounted) {
            setIsInitialFetchDone(true);
            return;
          }

          retryCount++;
          await new Promise((resolve) => setTimeout(resolve, retryDelay));
        } catch (error) {
          if (!isMounted) return;
          retryCount++;
          await new Promise((resolve) => setTimeout(resolve, retryDelay));
        }
      }

      if (isMounted) {
        console.error("Max retries reached, unable to fetch subscription data");
      }
    };

    if (!isInitialFetchDone) {
      fetchData();
    }

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [getToken, fetchSubscriptionData, isInitialFetchDone]);

  const { resizableRef, dimensions, handleMouseDown } = useResizable({
    horizontalDragDirection: position,
    size: {
      minWidth: 258,
      maxWidth: 480,
      initialWidth: 258,
    },
    panelKey: LocalStorageKey.DashboardSidebar,
  });

  const { isLoaded } = useAuth();

  const [showMobileWarning, setShowMobileWarning] = useState(false);

  useEffect(() => {
    const checkMobileDevice = () => {
      const hasShownWarning = localStorage.getItem("hasShownMobileWarning");
      if (hasShownWarning) return;

      const isMobileByScreen = window.innerWidth <= 768;
      const isMobileByTouch =
        "ontouchstart" in window ||
        navigator.maxTouchPoints > 0 ||
        // @ts-ignore - vendor prefix property
        navigator.msMaxTouchPoints > 0;

      if (isMobileByScreen && isMobileByTouch) {
        setShowMobileWarning(true);
        localStorage.setItem("hasShownMobileWarning", "true");
      }
    };

    checkMobileDevice();
  }, []);

  if (!isLoaded) {
    return (
      <div className={classNames("flex h-screen items-center justify-center")}>
        <Loader />
      </div>
    );
  }

  return (
    <>
      <div className={classNames("flex h-screen")}>
        {page === DashboardLayoutPage.Dashboard && (
          <div
            ref={resizableRef}
            style={{
              width: `${dimensions.width}px`,
            }}
            className={classNames(
              "flex border-r bg-light-accent px-2 pb-3 pt-6",
            )}
          >
            <aside className={classNames("flex flex-1 flex-col")}>
              <Link href={ROUTES.dashboard}>
                <Image
                  src={LogoText}
                  alt={"logo-text"}
                  width={124}
                  height={40}
                  className={classNames("cursor-pointer px-2")}
                />
              </Link>
              <div className="mb-4 mt-8">
                <AllDocumentButton />
              </div>
              <ListSection />
              <VersionDisplay />
            </aside>
            <div
              className={classNames("w-5 cursor-col-resize")}
              onMouseDown={handleMouseDown}
            >
              <div
                className={classNames(
                  "flex h-full items-center justify-center",
                )}
              >
                <Image
                  src={VerticalMove}
                  alt="vertical-move-icon"
                  className={classNames("rotate-180")}
                  unoptimized={true}
                />
              </div>
            </div>
          </div>
        )}
        <div className={classNames("flex flex-1 flex-col")}>
          <nav className={classNames("flex items-center border-b px-6 py-3")}>
            <div
              className={classNames("mr-40", {
                hidden: page === DashboardLayoutPage.Dashboard,
                "!mr-3": page === DashboardLayoutPage.Transcription,
              })}
            >
              <div
                onClick={() => {
                  // If we're on the search page, always go back to dashboard
                  if (router.pathname === ROUTES.search) {
                    router.push(ROUTES.dashboard);
                    return;
                  }

                  // For other pages, check if we came from search page
                  const hasSearchResults =
                    resultsDocumentAndList.length > 0 ||
                    resultsTranscript.length > 0 ||
                    resultsNote.length > 0;

                  if (hasSearchResults && wasSearchPageVisited) {
                    router.push(ROUTES.search);
                  } else {
                    router.push(ROUTES.dashboard);
                  }
                }}
                className={classNames(
                  "flex cursor-pointer items-center gap-1 rounded-lg p-3 hover:bg-light-foreground",
                )}
              >
                <Image
                  src={ChevronLeft}
                  alt={"chevron-left"}
                  unoptimized={true}
                />
                <p className={classNames("text-sm font-bold text-primary")}>
                  Back
                </p>
              </div>
            </div>
            <div
              className={classNames(
                "flex flex-1 items-center justify-between gap-4",
              )}
            >
              <SearchInput />
              <div className={classNames("flex w-fit items-center gap-4")}>
                <AddDocumentButton />
                <CustomUserButton />
              </div>
            </div>
          </nav>
          {children}
          <DashboardModal />
        </div>
      </div>
      <MobileWarningModal
        isOpen={showMobileWarning}
        onClose={() => setShowMobileWarning(false)}
      />
    </>
  );
};
