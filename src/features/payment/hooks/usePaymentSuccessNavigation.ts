import { type NativeStackNavigationProp, useNavigation } from "expo-router";

type SuccessParams = { clearRequestDraft?: string } & (
  | { orderUid: string }
  | { resultType: "request-published"; requestUid: string; totalCost?: string | number }
);

type CheckoutStack = {
  "(tabs)": undefined;
  "(modals)/request/payment-success": SuccessParams;
};

export function usePaymentSuccessNavigation() {
  const navigation = useNavigation<NativeStackNavigationProp<CheckoutStack>>();

  return (params: SuccessParams) => {
    // Keep completed checkout steps out of the history behind success and details.
    navigation.reset({
      index: 1,
      routes: [
        { name: "(tabs)", state: { routes: [{ name: "index" }], index: 0 } },
        { name: "(modals)/request/payment-success", params },
      ],
    });
  };
}
