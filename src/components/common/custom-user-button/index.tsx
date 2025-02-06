"use client";

import { UserButton } from "@clerk/nextjs";
import Image from "next/image";
import { SubscriptionContent } from "@/components/common/custom-user-button/subscription";
import { PaymentMethodContent } from "@/components/common/custom-user-button/payment-method";
import { InvoiceContent } from "@/components/common/custom-user-button/invoice";
import Subscription from "@/assets/icon/subscription.svg";
import CreditCard from "@/assets/icon/credit-card.svg";
import Invoice from "@/assets/icon/invoice.svg";

export const CustomUserButton = () => {
  return (
    <UserButton>
      <UserButton.UserProfilePage
        label="Subscription"
        labelIcon={
          <Image
            src={Subscription}
            alt={"subscription"}
            width={20}
            height={20}
            unoptimized={true}
          />
        }
        url={"subscription"}
      >
        <SubscriptionContent />
      </UserButton.UserProfilePage>
      <UserButton.UserProfilePage
        label="Payment method"
        labelIcon={
          <Image
            src={CreditCard}
            alt={"credit-card"}
            width={20}
            height={20}
            unoptimized={true}
          />
        }
        url={"credit-card"}
      >
        <PaymentMethodContent />
      </UserButton.UserProfilePage>
      <UserButton.UserProfilePage
        label="Invoices"
        labelIcon={
          <Image
            src={Invoice}
            alt={"invoices"}
            width={20}
            height={20}
            unoptimized={true}
          />
        }
        url={"invoice"}
      >
        <InvoiceContent />
      </UserButton.UserProfilePage>
    </UserButton>
  );
};
