import { StyleSheet, View } from "react-native";

interface ProgressBarProps {
  progress: number;
  color: string;
  track: string;
  height?: number;
}

export function ProgressBar({ progress, color, track, height = 8 }: ProgressBarProps) {
  const clamped = Math.min(Math.max(progress, 0), 1);
  return (
    <View style={[styles.track, { backgroundColor: track, height, borderRadius: height }]}>
      <View style={{ backgroundColor: color, width: `${clamped * 100}%`, height, borderRadius: height }} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    overflow: "hidden",
    width: "100%"
  }
});
