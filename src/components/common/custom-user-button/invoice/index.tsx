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
import { fetchInvoices } from "@/services/subscription-service";

type Props = {};

export const InvoiceContent: FunctionComponent<
  PropsWithChildren<Props>
> = () => {
  const [userInvoices, setUserInvoices] = useState<Invoice[]>([]);

  const fetchUserInvoice = useCallback(async (signal: AbortSignal) => {
    const invoices = await fetchInvoices(signal);
    if (!invoices) return;

    setUserInvoices(invoices);
  }, []);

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
