import { collection, onSnapshot, orderBy, query, where } from "firebase/firestore";
import { useCallback, useContext, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import FoodCard from "../components/FoodCard";
import { AuthContext } from "../context/AuthContext";
import { colors, spacing, typography } from "../constants/theme";
import { db } from "../../firebaseConfig";

export default function MyCollectionsScreen({ navigation }) {
  const { user } = useContext(AuthContext);
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchFoods = useCallback(() => {
    if (!user?.uid) return () => {};
    const q = query(
      collection(db, "foods"),
      where("claimedBy", "==", user.uid),
      orderBy("claimedAt", "desc")
    );
    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setFoods(list);
        setLoading(false);
        setRefreshing(false);
      },
      (err) => {
        console.warn(err);
        setLoading(false);
        setRefreshing(false);
      }
    );
    return unsubscribe;
  }, [user?.uid]);

  useEffect(() => {
    return fetchFoods();
  }, [fetchFoods]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchFoods();
  }, [fetchFoods]);

  const handlePress = (food) => {
    navigation.navigate("FoodDetails", { food });
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading your collections…</Text>
      </View>
    );
  }

  if (foods.length === 0) {
    return (
      <View style={styles.centered}>
        <View style={styles.emptyIconWrap}>
          <Ionicons name="basket-outline" size={48} color={colors.textMuted} />
        </View>
        <Text style={styles.emptyTitle}>No collections yet</Text>
        <Text style={styles.emptySub}>
          Foods you claim from the available list will appear here.
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      data={foods}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <FoodCard
          food={item}
          onPress={handlePress}
          showClaimed
          showPriority={false}
        />
      )}
      contentContainerStyle={styles.list}
      showsVerticalScrollIndicator={false}
      refreshing={refreshing}
      onRefresh={onRefresh}
    />
  );
}

const styles = StyleSheet.create({
  list: { paddingVertical: spacing.md, paddingBottom: 32 },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.xxl,
  },
  emptyIconWrap: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.borderLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.xl,
  },
  loadingText: { marginTop: spacing.md, ...typography.body, color: colors.textSecondary },
  emptyTitle: { ...typography.titleSmall, marginBottom: spacing.sm, textAlign: "center" },
  emptySub: { ...typography.bodySmall, textAlign: "center", color: colors.textMuted },
});
