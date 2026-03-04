import { doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { useContext, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Button from "../components/Button";
import { AuthContext } from "../context/AuthContext";
import { colors, radius, spacing, typography, PRIORITY_LABELS } from "../constants/theme";
import { db } from "../../firebaseConfig";

function getExpiryDisplay(food) {
  const raw = food.expiry;
  if (!raw) return "—";
  if (typeof raw?.toDate === "function") return raw.toDate().toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  if (typeof raw === "string") return raw;
  return String(raw);
}

export default function FoodDetailsScreen({ route, navigation }) {
  const { food } = route.params || {};
  const { user, isNgo } = useContext(AuthContext);
  const [claiming, setClaiming] = useState(false);

  if (!food) {
    return (
      <View style={styles.centered}>
        <Text style={styles.empty}>No food selected.</Text>
        <Button title="Go back" onPress={() => navigation.goBack()} />
      </View>
    );
  }

  const ingredientsStr = Array.isArray(food.ingredients)
    ? food.ingredients.join(", ")
    : food.ingredients || "—";
  const canClaim = isNgo && !food.claimedBy;
  const priorityLabel = food.priority ? (PRIORITY_LABELS[food.priority] || food.priority) : null;

  const handleClaim = async () => {
    if (!canClaim || !food.id) return;
    setClaiming(true);
    try {
      await updateDoc(doc(db, "foods", food.id), {
        claimedBy: user.uid,
        claimedAt: serverTimestamp(),
      });
      Alert.alert("Success", "You have claimed this food. It’s now in My collections.", [
        { text: "OK", onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      Alert.alert("Error", err.message || "Failed to claim.");
    } finally {
      setClaiming(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.card}>
        <View style={styles.titleRow}>
          <View style={styles.iconWrap}>
            <Ionicons name="restaurant" size={28} color={colors.primary} />
          </View>
          <View style={styles.titleBlock}>
            <Text style={styles.name}>{food.name}</Text>
            {priorityLabel ? (
              <View style={styles.priorityBadge}>
                <Text style={styles.priorityText}>{priorityLabel} priority</Text>
              </View>
            ) : null}
          </View>
        </View>

        <DetailRow icon="pricetag" label="Quantity" value={food.quantity} />
        <DetailRow icon="nutrition" label="Ingredients" value={ingredientsStr} />
        <DetailRow icon="calendar" label="Expiry" value={getExpiryDisplay(food)} />
        <DetailRow icon="location" label="Pick-up location" value={food.location || "—"} />

        {food.claimedBy && (
          <View style={styles.claimedBox}>
            <Ionicons name="checkmark-circle" size={20} color={colors.success} />
            <Text style={styles.claimedText}>This listing has been claimed.</Text>
          </View>
        )}
      </View>

      {canClaim && (
        <Button
          title={claiming ? "Claiming…" : "Claim this food"}
          onPress={handleClaim}
          disabled={claiming}
          style={styles.claimBtn}
        />
      )}

      <Button
        title="Back"
        variant="secondary"
        onPress={() => navigation.goBack()}
        style={styles.backBtn}
      />
    </ScrollView>
  );
}

function DetailRow({ icon, label, value }) {
  return (
    <View style={styles.row}>
      <Ionicons name={icon} size={18} color={colors.textMuted} style={styles.rowIcon} />
      <View style={styles.rowContent}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowValue}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.screen, paddingBottom: 40 },
  centered: { flex: 1, justifyContent: "center", alignItems: "center", padding: spacing.screen },
  empty: { ...typography.body, color: colors.textSecondary, marginBottom: spacing.lg },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: colors.borderLight,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  titleRow: { flexDirection: "row", marginBottom: spacing.xl },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.lg,
  },
  titleBlock: { flex: 1 },
  name: { ...typography.titleSmall, fontSize: 22, marginBottom: 4 },
  priorityBadge: {
    alignSelf: "flex-start",
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.sm,
  },
  priorityText: { ...typography.caption, fontWeight: "700", color: colors.primary },
  row: { flexDirection: "row", marginBottom: spacing.lg },
  rowIcon: { marginRight: spacing.md, marginTop: 2 },
  rowContent: { flex: 1 },
  rowLabel: { ...typography.label, marginBottom: 2 },
  rowValue: { ...typography.body, color: colors.text },
  claimedBox: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: spacing.md,
    padding: spacing.lg,
    backgroundColor: colors.secondaryLight,
    borderRadius: radius.md,
    gap: 8,
  },
  claimedText: { ...typography.body, fontWeight: "600", color: colors.success },
  claimBtn: { marginBottom: spacing.md },
  backBtn: {},
});
