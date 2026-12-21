import AsyncStorage from "@react-native-async-storage/async-storage";

const storageKey = (paymentMethodId: string) =>
  `payment-method-holder-name:${encodeURIComponent(paymentMethodId)}`;

export const paymentMethodNameStorage = {
  async getHolderName(paymentMethodId: string): Promise<string | undefined> {
    const holderName = await AsyncStorage.getItem(storageKey(paymentMethodId));
    return holderName?.trim() || undefined;
  },

  async saveHolderName(
    paymentMethodId: string,
    holderName: string,
  ): Promise<void> {
    const normalizedName = holderName.trim();
    if (!normalizedName) {
      throw new Error("Cardholder name cannot be empty.");
    }
    await AsyncStorage.setItem(storageKey(paymentMethodId), normalizedName);
  },
};
