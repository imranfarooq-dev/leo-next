import { Credit, Subscription } from "@/types/dashboard";
import { SubscriptionAction } from "@/contexts/actions";
import {
  createContext,
  Dispatch,
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useReducer,
} from "react";
import { fetchCreditAndSubscription } from "@/services/subscription-service";
import { useAuth } from "@clerk/nextjs";
import { FreePlanStatus } from "@/types/dashboard/subscription";

type SubscriptionState = {
  subscription: Subscription;
  credits: Credit;
  numberOfImages: number;
  showCreditsWarningModal: boolean;
  showStorageWarningModal: boolean;
  showPricingModal: boolean;
  showInitialPricingModal: boolean;
  showNoCreditAlert: boolean;
};

type SubscriptionContextValue = {
  state: SubscriptionState;
  dispatch: Dispatch<Action>;
  fetchSubscriptionStatusInfo: (signal?: AbortSignal) => void;
};

type Action =
  | { type: SubscriptionAction.SetSubscription; payload: Subscription }
  | { type: SubscriptionAction.SetCredits; payload: Credit }
  | { type: SubscriptionAction.SetNumberOfImages; payload: number }
  | { type: SubscriptionAction.SetCreditsWarningModal; payload: boolean }
  | { type: SubscriptionAction.SetStorageWarningModal; payload: boolean }
  | { type: SubscriptionAction.SetPricingModal; payload: boolean }
  | { type: SubscriptionAction.SetInitialPricingModal; payload: boolean }
  | { type: SubscriptionAction.SetNoCreditAlert; payload: boolean };

const defaultValue: SubscriptionState = {
  subscription: {} as Subscription,
  credits: {} as Credit,
  numberOfImages: 0,
  showCreditsWarningModal: false,
  showStorageWarningModal: false,
  showPricingModal: false,
  showNoCreditAlert: false,
  showInitialPricingModal: false,
};

export const SubscriptionContext = createContext<SubscriptionContextValue>({
  state: defaultValue,
  dispatch: () => null,
  fetchSubscriptionStatusInfo: () => null,
});

export const SubscriptionReducer = (
  state: SubscriptionState,
  action: Action,
): SubscriptionState => {
  switch (action.type) {
    case SubscriptionAction.SetSubscription:
      return { ...state, subscription: action.payload };
      break;
    case SubscriptionAction.SetCredits:
      return { ...state, credits: action.payload };
      break;
    case SubscriptionAction.SetNumberOfImages:
      return { ...state, numberOfImages: action.payload };
      break;
    case SubscriptionAction.SetCreditsWarningModal:
      return { ...state, showCreditsWarningModal: action.payload };
      break;
    case SubscriptionAction.SetStorageWarningModal:
      return { ...state, showStorageWarningModal: action.payload };
      break;
    case SubscriptionAction.SetPricingModal:
      return { ...state, showPricingModal: action.payload };
      break;
    case SubscriptionAction.SetInitialPricingModal:
      return { ...state, showInitialPricingModal: action.payload };
      break;
    case SubscriptionAction.SetNoCreditAlert:
      return { ...state, showNoCreditAlert: action.payload };
      break;
    default:
      return state;
  }
};

export const SubscriptionProvider: FunctionComponent<PropsWithChildren> = ({
  children,
}) => {
  const [state, dispatch] = useReducer(SubscriptionReducer, defaultValue);

  const { getToken } = useAuth();

  const fetchSubscriptionStatusInfo = useCallback(
    async (signal?: AbortSignal, retryCount = 10) => {
      try {
        const token = await getToken();
        if (!token) {
          if (retryCount > 0) {
            setTimeout(() => {
              fetchSubscriptionStatusInfo(signal, retryCount - 1);
            }, 1000);
          }
          return;
        }

        let data;
        for (let i = 0; i < 10; i++) {
          data = await fetchCreditAndSubscription(token, signal);
          if (data) break;
          await new Promise((resolve) => setTimeout(resolve, 1000));
        }

        if (!data) {
          console.error(
            "Failed to fetch subscription status and credits after retries",
          );
          return;
        }

        if (
          data.subscription.status === null &&
          data.subscription.free_plan_status === FreePlanStatus.NeverSubscribed
        ) {
          dispatch({
            type: SubscriptionAction.SetInitialPricingModal,
            payload: true,
          });
        }

        dispatch({
          type: SubscriptionAction.SetSubscription,
          payload: data.subscription,
        });
        dispatch({
          type: SubscriptionAction.SetCredits,
          payload: data.credits,
        });
        dispatch({
          type: SubscriptionAction.SetNumberOfImages,
          payload: data.numberOfImages,
        });
      } catch (error: any) {
        if (retryCount > 0) {
          setTimeout(() => {
            fetchSubscriptionStatusInfo(signal, retryCount - 1);
          }, 1000);
        }
        console.error(
          error.message ?? "Failed to fetch subscription status and credits",
        );
      }
    },
    [getToken],
  );

  useEffect(() => {
    const totalCredits =
      state.credits.lifetime_credits + state.credits.monthly_credits;

    dispatch({
      type: SubscriptionAction.SetNoCreditAlert,
      payload: !totalCredits,
    });
  }, [state.credits.lifetime_credits, state.credits.monthly_credits]);

  useEffect(() => {
    const controller = new AbortController();
    fetchSubscriptionStatusInfo(controller.signal);

    return () => {
      controller.abort();
    };
  }, [fetchSubscriptionStatusInfo]);

  return (
    <SubscriptionContext.Provider
      value={{ state, dispatch, fetchSubscriptionStatusInfo }}
    >
      {children}
    </SubscriptionContext.Provider>
  );
};

export const useSubscriptionContext = () => {
  const safeContext = useContext(SubscriptionContext);
  if (!safeContext) {
    throw new Error(
      "useSubscriptionContext must be used within SubscriptionProvider",
    );
  }

  return safeContext;
};
