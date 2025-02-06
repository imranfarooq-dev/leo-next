import classNames from "classnames";
import Image from "next/image";
import { CardBrand, PaymentMethod } from "@stripe/stripe-js";
import { FunctionComponent } from "react";
import { CardBrandIcon } from "@/shared/constants";

type Props = {
  paymentMethod: PaymentMethod;
};

export const PaymentMethodCard: FunctionComponent<Props> = ({
  paymentMethod,
}) => {
  return (
    <div className={classNames("flex gap-6 rounded-lg border p-3")}>
      <div className={classNames("flex flex-1 gap-2")}>
        <div className={classNames("rounded-md")}>
          <Image
            src={CardBrandIcon[paymentMethod.card?.brand as CardBrand]}
            alt={"mastercard"}
            width={70}
            height={48}
            unoptimized={true}
          />
        </div>
        <div className={classNames("flex flex-col gap-1")}>
          <p
            className={classNames(
              "text-sm font-semibold capitalize text-muted-secondary",
            )}
          >
            {`${paymentMethod.card?.brand} **** ${paymentMethod.card?.last4}`}
          </p>
          <p className={classNames("text-sm font-normal text-muted")}>
            {`Valid until ${paymentMethod.card?.exp_month}/${paymentMethod.card?.exp_year}`}
          </p>
        </div>
      </div>
    </div>
  );
};
