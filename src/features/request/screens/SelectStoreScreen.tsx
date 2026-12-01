import React from "react";
import { useRouter } from "expo-router";
import { useUnistyles } from "react-native-unistyles";
import { StoreSelectionScreen as SharedStoreSelectionScreen } from "../../../shared/components/StoreSelectionScreen";
import { useRequestCreation } from "../context/RequestCreationContext";

export function SelectStoreScreen() {
  const router = useRouter();
  const { theme } = useUnistyles();
  const { requestData, updateRequestData } = useRequestCreation();

  return (
    <SharedStoreSelectionScreen
      initialSelectedStores={requestData.stores || []}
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
