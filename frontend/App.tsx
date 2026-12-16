import { useState } from "react";
import { StatusBar } from "expo-status-bar";
import { StyleSheet, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { AppHeader } from "./src/components/layout/AppHeader";
import { BottomTabBar } from "./src/components/layout/BottomTabBar";
import { tabsByRole } from "./src/data/mockDashboard";
import { AppointmentsScreen } from "./src/screens/AppointmentsScreen";
import { DashboardScreen } from "./src/screens/DashboardScreen";
import { ModuleScreen } from "./src/screens/ModuleScreen";
import { colors } from "./src/theme/colors";
import type { Role, TabKey } from "./src/types/navigation";

export default function App() {
  const [role, setRole] = useState<Role>("Admin");
  const [activeTab, setActiveTab] = useState<TabKey>("home");

  const tabs = tabsByRole[role];
  const currentTab = tabs.find((t) => t.key === activeTab) ?? tabs[0];

  function handleRoleChange(nextRole: Role) {
    setRole(nextRole);
    setActiveTab("home");
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
        <StatusBar style="dark" />
        <AppHeader role={role} onRoleChange={handleRoleChange} />

        <View style={styles.body}>
          {currentTab.key === "home" ? (
            <DashboardScreen role={role} onNavigate={setActiveTab} />
          ) : currentTab.key === "appointments" ? (
            <AppointmentsScreen />
          ) : (
            <ModuleScreen title={currentTab.label} />
          )}
        </View>

        <BottomTabBar tabs={tabs} activeTab={currentTab.key} onSelectTab={setActiveTab} />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  body: {
    flex: 1,
  },
});
