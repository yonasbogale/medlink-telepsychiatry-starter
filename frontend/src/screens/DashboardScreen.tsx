import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { initialAppointments } from "../data/mockDashboard";
import { fetchHealth, fetchOverview, type HealthResponse } from "../lib/api";
import { colors } from "../theme/colors";
import type { OverviewMetrics, Role, StatItem, TabKey } from "../types/navigation";
import { AppointmentCard } from "../components/dashboard/AppointmentCard";
import { QuickActions } from "../components/dashboard/QuickActions";
import { StatCard } from "../components/dashboard/StatCard";
import { WeeklyChart } from "../components/dashboard/WeeklyChart";

interface DashboardScreenProps {
  role: Role;
  onNavigate: (tab: TabKey) => void;
}

export function DashboardScreen({ role, onNavigate }: DashboardScreenProps) {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [overview, setOverview] = useState<OverviewMetrics>({
    appointmentsToday: 24,
    activePatients: 1280,
    availableDoctors: 18,
    followUpsDue: 36,
  });

  useEffect(() => {
    fetchHealth().then((res) => setHealth(res));
    fetchOverview().then((res) => {
      if (res) setOverview(res);
    });
  }, []);

  const stats: StatItem[] = [
    {
      label: "Appointments today",
      value: String(overview.appointmentsToday),
      change: "+12.8% vs. last month",
    },
    {
      label: "Active patients",
      value: overview.activePatients.toLocaleString(),
      change: "+8.2% vs. last month",
    },
    {
      label: "Available clinicians",
      value: String(overview.availableDoctors),
      change: "On schedule",
    },
    {
      label: "Follow-ups due",
      value: String(overview.followUpsDue),
      change: "Needs attention",
      attention: true,
    },
  ];

  const heading = role === "Admin" ? "Good morning, Yonas" : "Good morning";
  const subtitle =
    role === "Admin"
      ? "Here’s what’s happening across your institution today."
      : role === "Doctor"
        ? "Here’s your clinical workspace for today."
        : "Your care journey, all in one place.";

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>MEDLINK TELEPSYCHIATRY</Text>
        <Text style={styles.heading}>{heading}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
        <View style={styles.statusRow}>
          <View
            style={[
              styles.statusDot,
              {
                backgroundColor:
                  health?.database === "connected" ? colors.primary : colors.warningText,
              },
            ]}
          />
          <Text style={styles.statusText}>
            {health
              ? `API ${health.status} · Supabase DB ${health.database}`
              : "Offline preview mode (start backend on :4000)"}
          </Text>
        </View>
      </View>

      {role === "Patient" ? (
        <View style={styles.panel}>
          <Text style={styles.sectionTitle}>Your next appointment</Text>
          <Text style={styles.muted}>
            Connect with your care team through a secure digital visit.
          </Text>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => onNavigate("appointments")}
          >
            <Text style={styles.primaryButtonText}>Book an appointment</Text>
          </TouchableOpacity>
        </View>
      ) : role === "Doctor" ? (
        <View style={styles.panel}>
          <Text style={styles.sectionTitle}>Clinical day summary</Text>
          <Text style={styles.muted}>
            6 sessions today · 3 notes to complete · 2 follow-ups due
          </Text>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => onNavigate("appointments")}
          >
            <Text style={styles.primaryButtonText}>Open schedule</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <View style={styles.statsGrid}>
            {stats.map((item) => (
              <StatCard key={item.label} item={item} />
            ))}
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Today’s appointments</Text>
              <TouchableOpacity onPress={() => onNavigate("appointments")}>
                <Text style={styles.link}>View all →</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.list}>
              {initialAppointments.map((item) => (
                <AppointmentCard key={item.id} item={item} />
              ))}
            </View>
          </View>

          <WeeklyChart />
          <QuickActions onNavigate={onNavigate} />
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    gap: 16,
    paddingBottom: 28,
  },
  hero: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  eyebrow: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
  },
  heading: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "700",
    marginTop: 4,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 13,
    marginTop: 4,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
  },
  statusText: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: "600",
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  section: {
    gap: 10,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700",
  },
  link: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: "600",
  },
  list: {
    gap: 10,
  },
  panel: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 10,
  },
  muted: {
    color: colors.textMuted,
    fontSize: 13,
  },
  primaryButton: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 4,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
});
