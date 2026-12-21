import { useLocalSearchParams, useRouter } from "expo-router";

import { CitySelectionScreen } from "../../../shared/components/CitySelectionScreen";
import { useTripCreation } from "../context/TripCreationContext";

export function LocationSearchScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ type: "From" | "To" }>();
  const { tripData, updateTripData } = useTripCreation();
  const type = params.type || "From";
  const isFrom = type === "From";

  return (
    <CitySelectionScreen
      headerTitle={type}
      promptTitle={isFrom ? "Where are you starting?" : "Where are you going?"}
      promptSubtitle={
        isFrom
          ? "Select your starting city."
          : "Select your destination city."
      }
      initialCityUid={
        isFrom ? tripData.originCityUid : tripData.destinationCityUid
      }
      initialCityName={
        isFrom ? tripData.originCityName : tripData.destinationCityName
      }
      onClose={() => router.back()}
      onSave={(cityUid, cityName) => {
        if (isFrom) {
          updateTripData({
            originCityUid: cityUid,
            originCityName: cityName,
            ...(tripData.originCityUid !== cityUid ? { stores: [] } : {}),
          });
        } else {
          updateTripData({
            destinationCityUid: cityUid,
            destinationCityName: cityName,
          });
        }
        router.back();
      }}
    />
  );
}
