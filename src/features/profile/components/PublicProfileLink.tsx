import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import type { PropsWithChildren } from "react";
import { Pressable, View, type StyleProp, type ViewStyle } from "react-native";
import { useUnistyles } from "react-native-unistyles";
import type { ProfileTarget } from "../validations/publicProfile";

type Props = PropsWithChildren<{
  uid?: string | null;
  role?: ProfileTarget["role"];
  name: string;
  showChevron?: boolean;
  style: StyleProp<ViewStyle>;
}>;

export function PublicProfileLink({ uid, role, name, style, children, showChevron = true }: Props) {
  const router = useRouter();
  const { theme } = useUnistyles();
  if (!role || !uid?.trim()) return <View style={style}>{children}</View>;

  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`View ${name}’s ${role} profile`}
      onPress={() => router.push({ pathname: "/public-profile/[uid]", params: { uid, role } })}
      style={({ pressed }) => [style, pressed && { opacity: 0.65 }]}
    >
      {children}
      {showChevron && (
        <MaterialCommunityIcons name="chevron-right" size={20} color={theme.colors.muted} />
      )}
    </Pressable>
  );
}
