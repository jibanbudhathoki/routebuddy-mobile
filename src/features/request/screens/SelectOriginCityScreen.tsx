import { useRouter } from "expo-router";
import { useUnistyles } from "react-native-unistyles";

import { CitySelectionScreen } from "../../../shared/components/CitySelectionScreen";
import { useRequestCreation } from "../context/RequestCreationContext";

export function SelectOriginCityScreen() {
  const router = useRouter();
  const { theme } = useUnistyles();
  const { requestData, updateRequestData } = useRequestCreation();

  return (
    <CitySelectionScreen
      headerTitle="Shopping From"
      promptTitle="Where will you shop?"
      promptSubtitle="Choose a city first. Stores will be shown for this city."
      initialCityUid={requestData.originCityUid}
      initialCityName={requestData.originCityName}
      accentColor={theme.colors.requestAccent}
      accentSoftColor={theme.colors.requestSoft}
      onClose={() => router.back()}
      onSave={(originCityUid, originCityName) => {
        updateRequestData({
          originCityUid,
          originCityName,
          ...(requestData.originCityUid !== originCityUid ? { stores: [] } : {}),
        });
        router.back();
      }}
    />
  );
}
