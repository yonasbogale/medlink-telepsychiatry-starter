import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { colors } from "../../theme/colors";
import type { Role } from "../../types/navigation";

interface AppHeaderProps {
  role: Role;
  onRoleChange: (role: Role) => void;
}

const roles: Role[] = ["Admin", "Doctor", "Patient"];

export function AppHeader({ role, onRoleChange }: AppHeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.brandRow}>
          <View style={styles.brandMark}>
            <Text style={styles.brandLetter}>M</Text>
          </View>
          <View>
            <Text style={styles.brandName}>medlink</Text>
            <Text style={styles.institution}>Amanuel Hospital</Text>
          </View>
        </View>

        <View style={styles.roleSwitch}>
          {roles.map((item) => {
            const active = item === role;
            return (
              <TouchableOpacity
                key={item}
                onPress={() => onRoleChange(item)}
                style={[styles.rolePill, active && styles.rolePillActive]}
              >
                <Text style={[styles.roleText, active && styles.roleTextActive]}>{item}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  brandMark: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  brandLetter: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  brandName: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700",
  },
  institution: {
    color: colors.textMuted,
    fontSize: 12,
  },
  roleSwitch: {
    flexDirection: "row",
    backgroundColor: colors.surfaceMuted,
    borderRadius: 999,
    padding: 3,
  },
  rolePill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  rolePillActive: {
    backgroundColor: colors.primary,
  },
  roleText: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: "600",
  },
  roleTextActive: {
    color: "#FFFFFF",
  },
});
