import { useRequestCreation } from "../../request/context/RequestCreationContext";
import { useRequestDetails } from "../../request/hooks/useRequestDetails";
import { useCities } from "../../../shared/city/hooks/useCities";
import { useStores } from "../../../shared/store/hooks/useStores";
import { calculateEstimate } from "../../../shared/utils/pricing";

interface UseCheckoutOrderDataParams {
  postId: string;
  fallbackStoreName?: string;
  fallbackStoreImageUrl?: string;
  fallbackOrigin?: string;
  fallbackDestination?: string;
  fallbackNeededBy?: string;
  fallbackLatestDeliveryBy?: string;
  fallbackTotalCost?: string;
}

export function useCheckoutOrderData({
  postId,
  fallbackStoreName,
  fallbackStoreImageUrl,
  fallbackOrigin,
  fallbackDestination,
  fallbackNeededBy,
  fallbackLatestDeliveryBy,
  fallbackTotalCost,
}: UseCheckoutOrderDataParams) {
  const { data: pendingRequestDetails } = useRequestDetails(postId);
  const { requestData, tripOrderConversation, checkoutPayment } =
    useRequestCreation();
  const matchingTripOrder =
    tripOrderConversation?.orderUid === postId ? tripOrderConversation : null;
  const isMatchingCreationContext =
    checkoutPayment?.requestUid === postId || matchingTripOrder !== null;
  const items = pendingRequestDetails?.items?.length
    ? pendingRequestDetails.items.map((item, index) => ({
        id: `${postId}-${index}`,
        name: item.item,
        description: item.description ?? "",
        estimatedPrice: item.estimatePrice,
      }))
    : isMatchingCreationContext
      ? (requestData.items ?? [])
      : [];
  const estimate = calculateEstimate(items);
  const tripOrderTotal = matchingTripOrder
    ? parseCurrencyAmount(matchingTripOrder.total)
    : null;
  const detailTotal = parseCurrencyAmount(pendingRequestDetails?.total);
  const listTotal = parseCurrencyAmount(fallbackTotalCost);
  const totalToPay = tripOrderTotal ?? detailTotal ?? listTotal ?? estimate.total;

  const { stores } = useStores({ limit: 100 });
  const { cities } = useCities();
  const requestStore = pendingRequestDetails?.stores?.[0];
  const contextStore = isMatchingCreationContext
    ? stores.find((store) => requestData.stores?.includes(store.uid))
    : undefined;
  const selectedStore = stores.find(
    (store) => store.uid === requestStore?.uid,
  ) ?? contextStore;
  const detailStoreNames = pendingRequestDetails?.stores
    ?.map((store) => store.name.trim())
    .filter(Boolean)
    .join(", ");
  const storeName =
    detailStoreNames ||
    fallbackStoreName ||
    matchingTripOrder?.storeNames.join(", ") ||
    selectedStore?.name ||
    "Store details unavailable";
  const detailOrigin =
    pendingRequestDetails?.origin ||
    (pendingRequestDetails?.trip
      ? cities.find(
          (city) => city.uid === pendingRequestDetails.trip?.origin,
        )?.name
      : pendingRequestDetails?.stores?.[0]?.location?.city?.name);
  const detailDestination =
    pendingRequestDetails?.destination ||
    (pendingRequestDetails?.trip
      ? cities.find(
          (city) => city.uid === pendingRequestDetails.trip?.destination,
        )?.name
      : pendingRequestDetails?.deliveryLocation?.city?.name);
  const contextDestination = isMatchingCreationContext
    ? cities.find((city) => city.uid === requestData.deliveryCityUid)?.name
    : undefined;
  const origin =
    detailOrigin ||
    fallbackOrigin ||
    matchingTripOrder?.origin ||
    selectedStore?.city?.name;
  const destination =
    detailDestination ||
    fallbackDestination ||
    matchingTripOrder?.destination ||
    contextDestination;
  const routeText =
    origin && destination
      ? `${origin} → ${destination}`
      : [origin, destination].filter(Boolean).join(" → ") ||
        "Route details unavailable";
  const neededBy =
    pendingRequestDetails?.neededBy ||
    fallbackNeededBy ||
    (isMatchingCreationContext ? requestData.dayNeeded : undefined) ||
    matchingTripOrder?.neededBy;
  const latestDeliveryBy =
    pendingRequestDetails?.latestDeliveryBy ||
    fallbackLatestDeliveryBy ||
    (isMatchingCreationContext
      ? requestData.latestDeliveryTime
      : undefined) ||
    matchingTripOrder?.latestDeliveryBy;
  const storeImage =
    selectedStore?.image ?? fallbackStoreImageUrl ?? null;
  const { subtotal, serviceFee, taxes, paymentProcessing } = estimate;
  const estimatedBreakdown = [
    { label: `Items Subtotal (${items.length} items)`, value: subtotal },
    { label: "Service Fee (15%)", value: serviceFee, showInfo: true },
    { label: "Estimated Taxes (5%)", value: taxes, showInfo: true },
    { label: "Payment Processing Fee", value: paymentProcessing },
  ].filter((row) => row.value > 0);
  const serverSubtotal = parseCurrencyAmount(
    pendingRequestDetails?.itemSubtotal,
  );
  const serverServiceFee = parseCurrencyAmount(
    pendingRequestDetails?.serviceFee,
  );
  const serverDriverFee = parseCurrencyAmount(
    pendingRequestDetails?.driverFee,
  );
  const serverPlatformFee = parseCurrencyAmount(
    pendingRequestDetails?.platformFee,
  );
  const serverTaxes = parseCurrencyAmount(pendingRequestDetails?.tax);
  const breakdownRows = pendingRequestDetails
    ? [
        {
          label: `Items Subtotal (${items.length} items)`,
          value: serverSubtotal ?? (items.length ? subtotal : null),
        },
        {
          label: "Service Fee",
          value: serverServiceFee ?? (items.length ? serviceFee : null),
          showInfo: true,
        },
        { label: "Driver Fee", value: serverDriverFee },
        { label: "Platform Fee", value: serverPlatformFee },
        {
          label: "Tax",
          value: serverTaxes ?? (items.length ? taxes : null),
          showInfo: true,
        },
      ].filter(
        (row): row is { label: string; value: number; showInfo?: boolean } =>
          row.value !== null && row.value > 0,
      )
    : isMatchingCreationContext
      ? estimatedBreakdown
      : [];
  const breakdownTotal = breakdownRows.reduce(
    (sum, row) => sum + Number(row.value.toFixed(2)),
    0,
  );
  const additionalAmount =
    Math.round((Number(totalToPay.toFixed(2)) - breakdownTotal) * 100) / 100;
  if (breakdownRows.length && Math.abs(additionalAmount) >= 0.01) {
    breakdownRows.push({
      label: additionalAmount > 0 ? "Additional fees" : "Adjustment",
      value: additionalAmount,
    });
  }

  return {
    breakdownRows,
    isTripOrder:
      matchingTripOrder !== null ||
      Boolean(pendingRequestDetails?.trip?.uid),
    latestDeliveryBy,
    neededBy,
    routeText,
    storeImage,
    storeName,
    totalToPay,
  };
}

function parseCurrencyAmount(
  value: string | number | null | undefined,
): number | null {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }
  if (!value) return null;

  const amount = Number(value.replace(/[^0-9.-]/g, ""));
  return Number.isFinite(amount) ? amount : null;
}
