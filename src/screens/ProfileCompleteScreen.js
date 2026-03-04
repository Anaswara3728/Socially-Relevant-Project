import { doc, setDoc } from "firebase/firestore";
import { useContext, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Button from "../components/Button";
import { AuthContext } from "../context/AuthContext";
import { colors, radius, spacing, typography } from "../constants/theme";
import { db } from "../../firebaseConfig";

const ROLES = [
  { key: "restaurant", label: "Restaurant", icon: "restaurant", desc: "Donate surplus food" },
  { key: "ngo", label: "NGO", icon: "people", desc: "Collect food for distribution" },
];

export default function ProfileCompleteScreen() {
  const { user, refreshUserProfile } = useContext(AuthContext);
  const [selected, setSelected] = useState("restaurant");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!user?.uid) return;
    setSaving(true);
    try {
      await setDoc(doc(db, "users", user.uid), {
        email: user.email,
        userType: selected,
      }, { merge: true });
      await refreshUserProfile();
    } catch (err) {
      console.warn(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Complete your profile</Text>
      <Text style={styles.subtitle}>Choose how you use MealBridge</Text>
      {ROLES.map((r) => (
        <TouchableOpacity
          key={r.key}
          onPress={() => setSelected(r.key)}
          style={[styles.roleCard, selected === r.key && styles.roleCardActive]}
        >
          <Ionicons
            name={r.icon}
            size={28}
            color={selected === r.key ? colors.primary : colors.textMuted}
          />
          <View style={styles.roleTextWrap}>
            <Text style={[styles.roleLabel, selected === r.key && styles.roleLabelActive]}>{r.label}</Text>
            <Text style={styles.roleDesc}>{r.desc}</Text>
          </View>
          {selected === r.key && <Ionicons name="checkmark-circle" size={24} color={colors.primary} />}
        </TouchableOpacity>
      ))}
      <Button title={saving ? "Saving…" : "Continue"} onPress={handleSave} disabled={saving} style={styles.btn} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.screen, paddingTop: 60, backgroundColor: colors.background },
  title: { ...typography.title, marginBottom: 4 },
  subtitle: { ...typography.subtitle, marginBottom: spacing.xl },
  roleCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.xl,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: colors.border,
    marginBottom: spacing.md,
    backgroundColor: colors.surface,
  },
  roleCardActive: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  roleTextWrap: { flex: 1, marginLeft: spacing.lg },
  roleLabel: { ...typography.titleSmall, marginBottom: 2 },
  roleLabelActive: { color: colors.primary },
  roleDesc: { ...typography.bodySmall, color: colors.textSecondary },
  btn: { marginTop: spacing.xl },
});
