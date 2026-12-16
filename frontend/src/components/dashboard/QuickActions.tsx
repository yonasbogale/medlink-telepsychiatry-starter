import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { colors } from "../../theme/colors";
import type { TabKey } from "../../types/navigation";

interface QuickActionsProps {
  onNavigate: (tab: TabKey) => void;
}

export function QuickActions({ onNavigate }: QuickActionsProps) {
  const actions: { title: string; subtitle: string; tab: TabKey }[] = [
    { title: "Register patient", subtitle: "New patient record", tab: "patients" },
    { title: "Add clinician", subtitle: "Invite care staff", tab: "team" },
    { title: "Manage schedule", subtitle: "Upcoming visits", tab: "appointments" },
  ];

  return (
    <View style={styles.panel}>
      <Text style={styles.title}>Quick actions</Text>
      <View style={styles.grid}>
        {actions.map((action) => (
          <TouchableOpacity
            key={action.title}
            style={styles.button}
            onPress={() => onNavigate(action.tab)}
          >
            <Text style={styles.btnTitle}>{action.title}</Text>
            <Text style={styles.btnSub}>{action.subtitle}</Text>
          </TouchableOpacity>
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
    gap: 10,
  },
  title: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700",
  },
  grid: {
    gap: 8,
  },
  button: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 10,
    padding: 12,
  },
  btnTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "700",
  },
  btnSub: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
});
