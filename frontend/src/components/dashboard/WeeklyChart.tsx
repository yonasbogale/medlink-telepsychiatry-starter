import { StyleSheet, Text, View } from "react-native";
import { weeklyConsultations } from "../../data/mockDashboard";
import { colors } from "../../theme/colors";

export function WeeklyChart() {
  return (
    <View style={styles.panel}>
      <Text style={styles.title}>Care overview</Text>
      <Text style={styles.subtitle}>186 consultations this week (+14.6%)</Text>
      <View style={styles.chartRow}>
        {weeklyConsultations.map((bar, index) => (
          <View style={styles.col} key={`${bar.day}-${index}`}>
            <View style={styles.track}>
              <View style={[styles.fill, { height: `${bar.height}%` }]} />
            </View>
            <Text style={styles.day}>{bar.day}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700",
  },
  subtitle: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: "600",
    marginTop: 2,
  },
  chartRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    height: 120,
    marginTop: 16,
    gap: 8,
  },
  col: {
    flex: 1,
    alignItems: "center",
    height: "100%",
  },
  track: {
    flex: 1,
    width: "100%",
    maxWidth: 24,
    backgroundColor: colors.surfaceMuted,
    borderRadius: 6,
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  fill: {
    width: "100%",
    backgroundColor: colors.primary,
    borderRadius: 6,
  },
  day: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: "600",
    marginTop: 6,
  },
});
