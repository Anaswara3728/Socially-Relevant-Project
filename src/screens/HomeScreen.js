import { useContext } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Button from "../components/Button";
import { AuthContext } from "../context/AuthContext";
import { colors, radius, shadow, spacing, typography } from "../constants/theme";

export default function HomeScreen({ navigation }) {
  const { userProfile, isRestaurant, isNgo, logout } = useContext(AuthContext);

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <View style={styles.logoWrap}>
          <Ionicons name="restaurant" size={36} color={colors.primary} />
        </View>
        <Text style={styles.title}>MealBridge</Text>
        <Text style={styles.tagline}>Reduce waste. Feed people.</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {isRestaurant ? "Restaurant" : "NGO"} • {userProfile?.email}
          </Text>
        </View>
      </View>

      <View style={styles.actions}>
        {isRestaurant && (
          <>
            <Button
              title="Submit food"
              onPress={() => navigation.navigate("FoodForm")}
              icon={({ size, color }) => <Ionicons name="add-circle-outline" size={size} color={color} />}
              style={styles.primaryBtn}
            />
            <Button
              title="My food listings"
              variant="secondary"
              onPress={() => navigation.navigate("FoodList")}
              icon={({ size, color }) => <Ionicons name="list" size={size} color={color} />}
              style={styles.btn}
            />
          </>
        )}

        {isNgo && (
          <>
            <Button
              title="Browse available foods"
              onPress={() => navigation.navigate("FoodList")}
              icon={({ size, color }) => <Ionicons name="search" size={size} color={color} />}
              style={styles.primaryBtn}
            />
            <Button
              title="My collections"
              variant="secondary"
              onPress={() => navigation.navigate("MyCollections")}
              icon={({ size, color }) => <Ionicons name="basket" size={size} color={color} />}
              style={styles.btn}
            />
          </>
        )}

        <Button
          title="Log out"
          variant="danger"
          onPress={logout}
          style={styles.logoutBtn}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.screen,
    paddingTop: 24,
  },
  hero: {
    marginBottom: spacing.xxl,
    alignItems: "center",
  },
  logoWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.lg,
    ...shadow.card,
  },
  title: {
    ...typography.title,
    fontSize: 28,
    marginBottom: 4,
  },
  tagline: {
    ...typography.subtitle,
    marginBottom: spacing.lg,
  },
  badge: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  badgeText: { ...typography.caption, color: colors.textSecondary, fontWeight: "600" },
  actions: { gap: 0 },
  primaryBtn: { marginBottom: spacing.md },
  btn: { marginBottom: spacing.md },
  logoutBtn: { marginTop: spacing.lg },
});
