import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRef, type ReactNode } from "react";
import { View } from "react-native";
import { Swipeable } from "react-native-gesture-handler";
import { StyleSheet,useUnistyles } from "react-native-unistyles";


interface SwipeToReplyMessageProps {
  children: ReactNode;
  enabled: boolean;
  onReply: () => void;
}

export function SwipeToReplyMessage({
  children,
  enabled,
  onReply,
}: SwipeToReplyMessageProps) {
  const { theme } = useUnistyles();
  const swipeableRef = useRef<Swipeable>(null);

  function renderReplyAction() {
    return (
      <View style={styles.replyAction}>
        <MaterialCommunityIcons
          name="reply"
          size={18}
          color={theme.colors.onPrimary}
        />
      </View>
    );
  }

  return (
    <Swipeable
      ref={swipeableRef}
      enabled={enabled}
      renderLeftActions={renderReplyAction}
      renderRightActions={renderReplyAction}
      friction={2}
      leftThreshold={48}
      rightThreshold={48}
      overshootLeft={false}
      overshootRight={false}
      onSwipeableOpen={() => {
        onReply();
        swipeableRef.current?.close();
      }}
    >
      {children}
    </Swipeable>
  );
}

const styles = StyleSheet.create((theme) => ({
  replyAction: {
    alignItems: "center",
    alignSelf: "stretch",
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.sm,
    justifyContent: "center",
    marginBottom: theme.spacing.xs,
    width: 44,
  },
}));
