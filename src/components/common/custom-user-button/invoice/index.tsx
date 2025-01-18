import {
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  useEffect,
  useState,
} from "react";
import classNames from "classnames";
import { InvoiceTable } from "@/components/common/custom-user-button/invoice/invoice-table";
import { Invoice } from "@/types/dashboard";
import { useAuth } from "@clerk/nextjs";
import { fetchInvoices } from "@/services/subscription-service";

type Props = {};

export const InvoiceContent: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  const [userInvoices, setUserInvoices] = useState<Invoice[]>([]);
  const { getToken } = useAuth();

  const fetchUserInvoice = useCallback(
    async (signal: AbortSignal) => {
      const token = await getToken();
      if (!token) return;

      const invoices = await fetchInvoices(token, signal);
      if (!invoices) return;

      setUserInvoices(invoices);
    },
    [getToken],
  );

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    fetchUserInvoice(signal);

    return () => {
      controller.abort();
    };
  }, [fetchUserInvoice]);
  return (
    <div className={classNames("flex flex-col gap-4")}>
      <p className={classNames("text-normal font-semibold")}>Invoices</p>
      <InvoiceTable invoices={userInvoices} />
    </div>
  );
};
