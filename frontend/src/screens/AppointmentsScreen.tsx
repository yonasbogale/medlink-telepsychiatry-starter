import { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { AppointmentCard } from "../components/dashboard/AppointmentCard";
import { initialAppointments } from "../data/mockDashboard";
import { validateAppointment } from "../lib/api";
import { colors } from "../theme/colors";

export function AppointmentsScreen() {
  const [patientId, setPatientId] = useState("patient_demo_1");
  const [clinicianId, setClinicianId] = useState("doctor_hana_1");
  const [feedback, setFeedback] = useState<string | null>(null);

  async function handleValidate() {
    const result = await validateAppointment({
      patientId: patientId.trim(),
      clinicianId: clinicianId.trim(),
      scheduledAt: new Date(Date.now() + 3600_000).toISOString(),
    });
    setFeedback(result.message);
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.panel}>
        <Text style={styles.title}>Validate appointment</Text>
        <Text style={styles.subtitle}>
          Tests POST /api/appointments/validate on your Node.js backend.
        </Text>

        <TextInput
          style={styles.input}
          value={patientId}
          onChangeText={setPatientId}
          placeholder="Patient ID"
          placeholderTextColor={colors.textMuted}
        />
        <TextInput
          style={styles.input}
          value={clinicianId}
          onChangeText={setClinicianId}
          placeholder="Clinician ID"
          placeholderTextColor={colors.textMuted}
        />

        <TouchableOpacity style={styles.button} onPress={handleValidate}>
          <Text style={styles.buttonText}>Validate booking input</Text>
        </TouchableOpacity>

        {feedback && <Text style={styles.feedback}>{feedback}</Text>}
      </View>

      <Text style={styles.sectionTitle}>Scheduled consultations</Text>
      <View style={styles.list}>
        {initialAppointments.map((item) => (
          <AppointmentCard key={item.id} item={item} />
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    gap: 14,
    paddingBottom: 28,
  },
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
  subtitle: {
    color: colors.textMuted,
    fontSize: 12,
  },
  input: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: colors.text,
    fontSize: 14,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  feedback: {
    color: colors.primaryDark,
    fontSize: 12,
    fontWeight: "600",
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700",
  },
  list: {
    gap: 10,
  },
});
