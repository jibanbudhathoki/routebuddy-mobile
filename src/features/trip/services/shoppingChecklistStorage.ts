import AsyncStorage from "@react-native-async-storage/async-storage";
import { z } from "zod";

const checkedItemsSchema = z.array(z.string().min(1));
type ShoppingChecklistScope = "trip" | "order";
const storageKey = (uid: string, scope: ShoppingChecklistScope) =>
  `${scope}-shopping-checklist:${encodeURIComponent(uid)}`;

export const shoppingChecklistStorage = {
  async getCheckedItems(
    uid: string,
    scope: ShoppingChecklistScope = "trip",
  ): Promise<string[]> {
    const value = await AsyncStorage.getItem(storageKey(uid, scope));
    if (value === null) return [];

    let parsedValue: unknown;
    try {
      parsedValue = JSON.parse(value);
    } catch {
      throw new Error("Saved shopping checklist data could not be read.");
    }

    const parsed = checkedItemsSchema.safeParse(parsedValue);
    if (!parsed.success) {
      throw new Error("Saved shopping checklist data is invalid.");
    }
    return parsed.data;
  },

  async saveCheckedItems(
    uid: string,
    checkedItems: string[],
    scope: ShoppingChecklistScope = "trip",
  ): Promise<void> {
    const parsed = checkedItemsSchema.safeParse([...new Set(checkedItems)]);
    if (!parsed.success) {
      throw new Error("Shopping checklist contains invalid item selections.");
    }
    await AsyncStorage.setItem(
      storageKey(uid, scope),
      JSON.stringify(parsed.data),
    );
  },
};
