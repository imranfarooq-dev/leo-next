import { FunctionComponent, PropsWithChildren } from "react";
import classNames from "classnames";
import { Button } from "@/components/ui/Button";
import { LifetimeCredit } from "@/types/user-profile";
import { CONTACT_EMAIL } from "@/shared/constants";

type Props = {
  handleCheckout?: (priceId: string) => void;
  lifetimeCredit: LifetimeCredit;
};

export const CreditList: FunctionComponent<PropsWithChildren<Props>> = ({
  lifetimeCredit,
  handleCheckout,
}) => {
  return (
    <div
      className={classNames(
        "grid grid-cols-3 items-center border-b py-2.5 pl-3 last:border-none",
      )}
    >
      <p className={classNames("text-sm font-normal text-muted-secondary")}>
        {lifetimeCredit.productName}
      </p>
      <p className={classNames("text-sm font-normal text-muted-secondary")}>
        {`$${lifetimeCredit.price}`}
      </p>
      {handleCheckout ? (
        <Button
          variant={"outline"}
          className={classNames("py-2.5 text-sm font-medium")}
          onClick={() => handleCheckout(lifetimeCredit.priceId)}
        >
          Buy credits
        </Button>
      ) : (
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className={classNames(
            "rounded-lg border py-2.5 text-center text-sm font-medium",
          )}
        >
          Buy credits
        </a>
      )}
    </div>
  );
};
