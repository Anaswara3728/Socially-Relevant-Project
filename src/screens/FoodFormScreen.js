import { addDoc, collection, serverTimestamp, Timestamp } from "firebase/firestore";
import { useContext, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Button from "../components/Button";
import { AuthContext } from "../context/AuthContext";
import { colors, radius, spacing, typography, PRIORITY, PRIORITY_LABELS } from "../constants/theme";
import { db } from "../../firebaseConfig";

function parseExpiryToTimestamp(input) {
  const s = (input || "").trim();
  if (!s) return null;
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return null;
  return Timestamp.fromDate(d);
}

export default function FoodFormScreen({ navigation }) {
  const { user } = useContext(AuthContext);
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [ingredients, setIngredients] = useState("");
  const [expiry, setExpiry] = useState("");
  const [location, setLocation] = useState("");
  const [priority, setPriority] = useState(PRIORITY.NORMAL);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!name.trim()) {
      Alert.alert("Missing info", "Please enter food name.");
      return;
    }
    if (!quantity.trim()) {
      Alert.alert("Missing info", "Please enter quantity.");
      return;
    }
    setSubmitting(true);
    try {
      const ingredientsList = ingredients
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const expiryTimestamp = parseExpiryToTimestamp(expiry);
      await addDoc(collection(db, "foods"), {
        name: name.trim(),
        quantity: quantity.trim(),
        ingredients: ingredientsList,
        expiry: expiryTimestamp || expiry.trim() || null,
        location: location.trim() || null,
        priority: priority || PRIORITY.NORMAL,
        submittedBy: user.uid,
        claimedBy: null,
        createdAt: serverTimestamp(),
      });
      Alert.alert("Done", "Food listing added. NGOs can now see and claim it.", [
        { text: "OK", onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      Alert.alert("Error", err.message || "Failed to add food.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={80}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerCard}>
          <Ionicons name="restaurant-outline" size={28} color={colors.primary} />
          <Text style={styles.title}>Add food listing</Text>
          <Text style={styles.subtitle}>Help reduce waste. List surplus food for NGOs to collect.</Text>
        </View>

        <Text style={styles.label}>Food name *</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Vegetable curry"
          placeholderTextColor={colors.textMuted}
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
        />

        <Text style={styles.label}>Quantity *</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. 10 portions, 5 kg"
          placeholderTextColor={colors.textMuted}
          value={quantity}
          onChangeText={setQuantity}
        />

        <Text style={styles.label}>Collection priority</Text>
        <View style={styles.priorityRow}>
          {[PRIORITY.URGENT, PRIORITY.HIGH, PRIORITY.NORMAL].map((p) => (
            <TouchableOpacity
              key={p}
              onPress={() => setPriority(p)}
              style={[
                styles.priorityChip,
                priority === p && styles.priorityChipActive,
                p === PRIORITY.URGENT && priority === p && styles.priorityUrgent,
                p === PRIORITY.HIGH && priority === p && styles.priorityHigh,
              ]}
            >
              <Text
                style={[
                  styles.priorityChipText,
                  priority === p && styles.priorityChipTextActive,
                ]}
              >
                {PRIORITY_LABELS[p] || p}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Ingredients (comma-separated)</Text>
        <TextInput
          style={[styles.input, styles.inputMultiline]}
          placeholder="e.g. rice, vegetables, spices"
          placeholderTextColor={colors.textMuted}
          value={ingredients}
          onChangeText={setIngredients}
          multiline
          numberOfLines={3}
        />

        <Text style={styles.label}>Expiry (date helps NGOs prioritize)</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. 2025-03-10 or Tomorrow"
          placeholderTextColor={colors.textMuted}
          value={expiry}
          onChangeText={setExpiry}
        />

        <Text style={styles.label}>Pick-up location</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Downtown Kitchen, 123 Main St"
          placeholderTextColor={colors.textMuted}
          value={location}
          onChangeText={setLocation}
        />

        <View style={styles.actions}>
          <Button
            title={submitting ? "Adding…" : "Submit listing"}
            onPress={handleSubmit}
            disabled={submitting}
          />
          <Button
            title="Cancel"
            variant="secondary"
            onPress={() => navigation.goBack()}
            style={styles.cancelBtn}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.screen, paddingBottom: 40 },
  headerCard: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.lg,
    padding: spacing.xl,
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  title: { ...typography.titleSmall, marginBottom: 4 },
  subtitle: { ...typography.bodySmall, color: colors.textSecondary },
  label: { ...typography.label, marginBottom: 6, marginTop: 4 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.lg,
    fontSize: 16,
    backgroundColor: colors.surface,
    marginBottom: spacing.lg,
    color: colors.text,
  },
  inputMultiline: {
    minHeight: 88,
    textAlignVertical: "top",
  },
  priorityRow: { flexDirection: "row", gap: spacing.sm, marginBottom: spacing.lg },
  priorityChip: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: "center",
  },
  priorityChipActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  priorityUrgent: { borderColor: colors.urgent, backgroundColor: "#fef2f2" },
  priorityHigh: { borderColor: colors.warning, backgroundColor: "#fffbeb" },
  priorityChipText: { ...typography.bodySmall, color: colors.textMuted, fontWeight: "600" },
  priorityChipTextActive: { color: colors.primary, fontWeight: "700" },
  actions: { marginTop: 8 },
  cancelBtn: { marginTop: 12 },
});
