import { StyleSheet, Text, View } from "react-native";
import { colors } from "../../theme/colors";
import type { AppointmentItem } from "../../types/navigation";

interface AppointmentCardProps {
  item: AppointmentItem;
}

export function AppointmentCard({ item }: AppointmentCardProps) {
  const badgeStyle =
    item.status === "Confirmed"
      ? styles.confirmed
      : item.status === "In progress"
        ? styles.inProgress
        : styles.pending;

  const badgeTextStyle =
    item.status === "Confirmed"
      ? styles.confirmedText
      : item.status === "In progress"
        ? styles.inProgressText
        : styles.pendingText;

  return (
    <View style={styles.card}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{item.initials}</Text>
      </View>
      <View style={styles.details}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.meta}>{item.type}</Text>
        <Text style={styles.meta}>
          {item.time} · {item.doctor}
        </Text>
      </View>
      <View style={[styles.badge, badgeStyle]}>
        <Text style={[styles.badgeText, badgeTextStyle]}>{item.status}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 999,
    backgroundColor: colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: colors.primaryDark,
    fontWeight: "700",
    fontSize: 13,
  },
  details: {
    flex: 1,
  },
  name: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "700",
  },
  meta: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
  },
  confirmed: { backgroundColor: colors.successBg },
  confirmedText: { color: colors.successText },
  inProgress: { backgroundColor: colors.infoBg },
  inProgressText: { color: colors.infoText },
  pending: { backgroundColor: colors.warningBg },
  pendingText: { color: colors.warningText },
});
