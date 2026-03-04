import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radius, shadow, spacing, typography } from "../constants/theme";
import { PRIORITY_LABELS } from "../constants/theme";

function getExpiryDisplay(food) {
  const raw = food.expiry;
  if (!raw) return null;
  if (typeof raw?.toDate === "function") return raw.toDate().toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  if (typeof raw === "string") return raw;
  return String(raw);
}

function isUrgent(food) {
  const raw = food.expiry;
  if (!raw) return false;
  let date;
  if (typeof raw?.toDate === "function") date = raw.toDate();
  else if (typeof raw === "string") date = new Date(raw);
  else return false;
  const now = new Date();
  const hoursLeft = (date - now) / (1000 * 60 * 60);
  return hoursLeft <= 24 && hoursLeft >= 0;
}

function isExpired(food) {
  const raw = food.expiry;
  if (!raw) return false;
  let date;
  if (typeof raw?.toDate === "function") date = raw.toDate();
  else if (typeof raw === "string") date = new Date(raw);
  else return false;
  return date < new Date();
}

export default function FoodCard({ food, onPress, showClaimed, showPriority = true }) {
  const expiryStr = getExpiryDisplay(food);
  const claimed = !!food.claimedBy;
  const urgent = showPriority && isUrgent(food);
  const expired = isExpired(food);
  const priority = food.priority || "normal";

  return (
    <Pressable
      onPress={() => onPress?.(food)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View style={styles.iconWrap}>
            <Ionicons name="restaurant" size={22} color={colors.primary} />
          </View>
          <Text style={styles.name} numberOfLines={1}>
            {food.name}
          </Text>
        </View>
        <View style={styles.badges}>
          {showClaimed && claimed && (
            <View style={styles.claimedBadge}>
              <Ionicons name="checkmark-circle" size={14} color={colors.success} />
              <Text style={styles.claimedText}>Claimed</Text>
            </View>
          )}
          {showPriority && !claimed && priority === "urgent" && (
            <View style={[styles.priorityBadge, styles.urgentBadge]}>
              <Text style={styles.priorityText}>{PRIORITY_LABELS.urgent || "Urgent"}</Text>
            </View>
          )}
          {showPriority && !claimed && priority === "high" && (
            <View style={[styles.priorityBadge, styles.highBadge]}>
              <Text style={styles.priorityText}>{PRIORITY_LABELS.high || "High"}</Text>
            </View>
          )}
          {urgent && !claimed && (
            <View style={[styles.priorityBadge, styles.urgentBadge]}>
              <Text style={styles.priorityText}>Expires soon</Text>
            </View>
          )}
          {expired && (
            <View style={[styles.priorityBadge, styles.expiredBadge]}>
              <Text style={styles.expiredBadgeText}>Expired</Text>
            </View>
          )}
        </View>
      </View>
      <View style={styles.meta}>
        <View style={styles.metaRow}>
          <Ionicons name="pricetag" size={14} color={colors.textMuted} />
          <Text style={styles.quantity}>{food.quantity}</Text>
        </View>
        {food.location ? (
          <View style={styles.metaRow}>
            <Ionicons name="location" size={14} color={colors.textMuted} />
            <Text style={styles.location} numberOfLines={1}>{food.location}</Text>
          </View>
        ) : null}
      </View>
      {food.ingredients?.length > 0 && (
        <Text style={styles.ingredients} numberOfLines={2}>
          {Array.isArray(food.ingredients) ? food.ingredients.join(", ") : food.ingredients}
        </Text>
      )}
      {expiryStr && (
        <Text style={[styles.expiry, expired && styles.expiryExpired]}>
          Expiry: {expiryStr}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginHorizontal: spacing.screen,
    marginVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.borderLight,
    ...shadow.card,
  },
  pressed: { opacity: 0.92 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: spacing.md,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: spacing.sm,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.md,
  },
  name: {
    ...typography.titleSmall,
    flex: 1,
  },
  badges: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  claimedBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.secondaryLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.sm,
    gap: 4,
  },
  claimedText: { fontSize: 12, fontWeight: "600", color: colors.success },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.sm,
  },
  urgentBadge: { backgroundColor: "#fef2f2" },
  highBadge: { backgroundColor: "#fffbeb" },
  expiredBadge: { backgroundColor: "#fef2f2" },
  priorityText: { fontSize: 11, fontWeight: "700", color: colors.textSecondary },
  expiredBadgeText: { fontSize: 11, fontWeight: "700", color: colors.error },
  meta: { marginBottom: spacing.sm },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 4 },
  quantity: { ...typography.bodySmall, color: colors.textSecondary },
  location: { ...typography.bodySmall, color: colors.textSecondary, flex: 1 },
  ingredients: { ...typography.bodySmall, color: colors.textMuted, marginBottom: 4 },
  expiry: { ...typography.caption, color: colors.textMuted },
  expiryExpired: { color: colors.error },
});
