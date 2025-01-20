import {
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  useEffect,
  useState,
} from "react";
import classNames from "classnames";
import { fetchPaymentMethods } from "@/services/subscription-service";
import { PaymentMethod } from "@stripe/stripe-js";
import { useAuth } from "@clerk/nextjs";
import { PaymentMethodCard } from "@/components/common/custom-user-button/payment-method/PaymentMethodCard";

type Props = {};

export const PaymentMethodContent: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const { getToken } = useAuth();

  const fetchUserPaymentMethods = useCallback(
    async (signal: AbortSignal) => {
      const token = await getToken();
      if (!token) return;

      const paymentMethods = await fetchPaymentMethods(token, signal);
      setPaymentMethods(paymentMethods || []);
    },
    [getToken],
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchUserPaymentMethods(controller.signal);

    return () => controller.abort();
  }, [fetchUserPaymentMethods]);

  return (
    <div className={classNames("flex flex-col gap-4")}>
      <p className={classNames("text-normal font-semibold")}>Payment method</p>
      {paymentMethods.map((paymentMethod: PaymentMethod) => (
        <PaymentMethodCard
          key={paymentMethod.id}
          paymentMethod={paymentMethod}
        />
      ))}
    </div>
  );
};
