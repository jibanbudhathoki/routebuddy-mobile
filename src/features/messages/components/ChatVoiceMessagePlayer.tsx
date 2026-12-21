import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { useEffect, useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

export function ChatVoiceMessagePlayer({ uri }: { uri: string }) {
  const { theme } = useUnistyles();
  const player = useAudioPlayer(uri, { updateInterval: 250 });
  const status = useAudioPlayerStatus(player);
  const replay = useRef<symbol | null>(null);
  const [playbackFailed, setPlaybackFailed] = useState(false);

  useEffect(() => {
    return () => {
      replay.current = null;
    };
  }, [player, uri]);

  const progress =
    status.duration > 0
      ? Math.min(status.currentTime / status.duration, 1)
      : 0;

  async function togglePlayback() {
    if (replay.current) return;
    const token = Symbol();
    setPlaybackFailed(false);
    try {
      // The rendered status can be one update behind a quick second tap.
      const current = player.currentStatus;
      if (current.playing) {
        player.pause();
        return;
      }
      if (
        status.didJustFinish ||
        current.playbackState === "ended" ||
        (current.duration > 0 && current.currentTime >= current.duration)
      ) {
        replay.current = token;
        await player.seekTo(0);
        if (replay.current !== token) return;
      }
      player.play();
    } catch {
      setPlaybackFailed(true);
    } finally {
      if (replay.current === token) replay.current = null;
    }
  }

  return (
    <View style={styles.voice}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          status.playing ? "Pause voice message" : "Play voice message"
        }
        onPress={togglePlayback}
        style={({ pressed }) => [styles.touchTarget, pressed && styles.pressed]}
      >
        <View style={styles.playButton}>
          <MaterialCommunityIcons
            name={status.playing ? "pause" : "play"}
            size={22}
            color={theme.colors.onPrimary}
          />
        </View>
      </Pressable>
      <View style={styles.voiceDetails}>
        <View style={styles.track}>
          <View style={[styles.progress, { width: `${progress * 100}%` }]} />
        </View>
        <Text style={styles.duration}>
          {playbackFailed ? "Tap to retry" : formatDuration(
            status.playing || status.currentTime > 0
              ? status.currentTime
              : status.duration,
          )}
        </Text>
      </View>
    </View>
  );
}

function formatDuration(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const wholeSeconds = Math.floor(seconds);
  return `${Math.floor(wholeSeconds / 60)}:${String(wholeSeconds % 60).padStart(2, "0")}`;
}

const styles = StyleSheet.create((theme) => ({
  voice: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.sm,
    minWidth: 190,
    paddingVertical: theme.spacing.xs,
  },
  touchTarget: {
    alignItems: "center",
    justifyContent: "center",
    height: 48,
    width: 48,
  },
  pressed: {
    opacity: 0.65,
  },
  playButton: {
    alignItems: "center",
    backgroundColor: theme.colors.primary,
    borderRadius: 20,
    height: 38,
    justifyContent: "center",
    width: 38,
  },
  voiceDetails: {
    flex: 1,
    gap: 4,
  },
  track: {
    backgroundColor: theme.colors.border,
    borderRadius: 2,
    height: 4,
    overflow: "hidden",
  },
  progress: {
    backgroundColor: theme.colors.primary,
    height: "100%",
  },
  duration: {
    color: theme.colors.muted,
    fontSize: theme.typography.compact,
  },
}));
