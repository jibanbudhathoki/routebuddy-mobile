import React from "react";
import { useRouter } from "expo-router";
import { useUnistyles } from "react-native-unistyles";
import { CitySelectionScreen } from "../../../shared/components/CitySelectionScreen";
import { StoreSelectionScreen as SharedStoreSelectionScreen } from "../../../shared/components/StoreSelectionScreen";
import { useRequestCreation } from "../context/RequestCreationContext";

export function SelectStoreScreen() {
  const router = useRouter();
  const { theme } = useUnistyles();
  const { requestData, updateRequestData } = useRequestCreation();

  if (!requestData.originCityUid) {
    return (
      <CitySelectionScreen
        headerTitle="Shopping From"
        promptTitle="Where will you shop?"
        promptSubtitle="Choose a city first. Stores will be shown for this city."
        initialCityUid={requestData.originCityUid}
        initialCityName={requestData.originCityName}
        accentColor={theme.colors.request}
        accentSoftColor={theme.colors.requestSoft}
        onClose={() => router.back()}
        onSave={(originCityUid, originCityName) => {
          updateRequestData({
            originCityUid,
            originCityName,
            ...(requestData.originCityUid !== originCityUid
              ? { stores: [] }
              : {}),
          });
        }}
      />
    );
  }

  return (
    <SharedStoreSelectionScreen
      initialSelectedStores={requestData.stores || []}
      cityUid={requestData.originCityUid}
      accentColor={theme.colors.request}
      accentSoftColor={theme.colors.requestSoft}
      onClose={() => router.back()}
      onSave={(selectedStores) => {
        updateRequestData({ stores: selectedStores });
        router.back();
      }}
    />
  );
}
