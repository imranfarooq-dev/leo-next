import { FunctionComponent, PropsWithChildren } from "react";
import classNames from "classnames";
import Image from "next/image";
import { PricingCardType } from "@/shared/constants";
import { Button } from "@/components/ui/Button";
import WhiteTick from "@/assets/icon/white-tick.svg";
import BlackTick from "@/assets/icon/black-tick.svg";

type Props = {
  type: PricingCardType;
  title: string;
  label?: string;
  priceSection?: { price: string; title?: string; description?: string };
  textSection?: string;
  buttonText: string;
  buttonClick: () => void;
  features: string[];
};

export const PricingCard: FunctionComponent<PropsWithChildren<Props>> = ({
  type,
  title,
  label,
  priceSection,
  textSection,
  buttonText,
  buttonClick,
  features,
}) => {
  return (
    <div
      className={classNames(
        "flex w-full flex-col gap-6 rounded-xl p-5 lg:w-72 lg:gap-8 lg:p-6",
        {
          "border bg-white": type === PricingCardType.Default,
          "bg-primary": type === PricingCardType.Popular,
          "border border-light bg-light-foreground":
            type === PricingCardType.Primary,
        },
      )}
    >
      {/*Label*/}
      <div className={classNames("flex justify-between")}>
        <p
          className={classNames("text-2xl font-bold lg:text-7", {
            "text-white": type === PricingCardType.Popular,
          })}
        >
          {title}
        </p>
        {label && (
          <p className={classNames("text-sm font-normal text-orange")}>
            {label}
          </p>
        )}
      </div>

      {/*Price/Title section*/}
      <div
        className={classNames("flex min-h-27 flex-col items-center gap-2", {
          "text-white": type === PricingCardType.Popular,
        })}
      >
        {priceSection && (
          <>
            <p
              className={classNames(
                "font-optima text-4xl font-bold lg:text-5xl",
              )}
            >
              {priceSection.price}
            </p>
            <p className={classNames("font-bold")}>{priceSection.title}</p>
            <p
              className={classNames("text-sm", {
                "text-light": type === PricingCardType.Popular,
                "text-muted": type === PricingCardType.Primary,
              })}
            >
              {priceSection.description}
            </p>
          </>
        )}
        {textSection && (
          <p className={classNames("text-3xl font-bold")}>{textSection}</p>
        )}
      </div>

      <Button
        onClick={buttonClick}
        className={classNames("px-6", {
          hidden: type !== PricingCardType.Popular,
        })}
      >
        {buttonText}
      </Button>
      <Button
        variant={"outline"}
        onClick={buttonClick}
        className={classNames({
          "border bg-white text-black": type !== PricingCardType.Popular,
          hidden: type === PricingCardType.Popular,
        })}
      >
        {buttonText}
      </Button>
      <div className={classNames("flex flex-col gap-2")}>
        {features.map((feature: string) => (
          <div key={feature} className={classNames("flex gap-3")}>
            <Image
              src={type === PricingCardType.Popular ? WhiteTick : BlackTick}
              alt={"tick"}
              width={16}
              height={16}
              unoptimized={true}
            />
            <p
              className={classNames({
                "text-light": type === PricingCardType.Popular,
                "text-muted-secondary": type !== PricingCardType.Popular,
              })}
            >
              {feature}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
