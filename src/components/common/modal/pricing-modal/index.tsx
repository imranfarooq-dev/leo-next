import {
  FunctionComponent,
  PropsWithChildren,
  useCallback,
  useEffect,
  useState,
} from "react";
import Modal from "@/components/ui/Modal";
import classNames from "classnames";
import Image from "next/image";
import MutedCross from "@/assets/icon/muted-cross.svg";
import { Button } from "@/components/ui/Button";
import { useSubscriptionStore } from "@/stores/useSubscriptionStore";
import { SubscriptionPlanSection } from "@/components/common/custom-user-button/subscription/subscription-plan";
import { fetchPricing } from "@/services/subscription-service";
import { StripeProduct } from "@/types/dashboard";

export const PricingModal: FunctionComponent<PropsWithChildren> = () => {
  const { showPricingModal, setPricingModal } = useSubscriptionStore();

  const [products, setProducts] = useState<StripeProduct[]>([]);

  const handleClose = useCallback(() => {
    setPricingModal(false);
  }, [setPricingModal]);

  const fetchStripeProducts = useCallback(async (signal: AbortSignal) => {
    const stripeProducts = await fetchPricing(signal);
    if (!stripeProducts) return;

    const monthlyPlans = stripeProducts.filter(
      (product: any) => !!product?.default_price?.recurring,
    );

    setProducts(monthlyPlans);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchStripeProducts(controller.signal);

    return () => controller.abort();
  }, [fetchStripeProducts]);

  return (
    <Modal isOpen={showPricingModal}>
      <div className={classNames("flex flex-col gap-6")}>
        <div className={classNames("flex items-start justify-between")}>
          <h2 className={classNames("text-2xl font-bold leading-8")}>
            Subscription plans
          </h2>
          <Button
            variant="text"
            className={classNames("!p-1")}
            onClick={handleClose}
          >
            <Image src={MutedCross} alt="close-modal" unoptimized={true} />
          </Button>
        </div>

        <div className={classNames("max-h-[70vh] overflow-y-auto pr-2")}>
          <SubscriptionPlanSection plans={products} showHeader={false} />
        </div>
      </div>
    </Modal>
  );
};
