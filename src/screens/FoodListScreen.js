import { collection, onSnapshot, orderBy, query, where } from "firebase/firestore";
import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import FoodCard from "../components/FoodCard";
import { AuthContext } from "../context/AuthContext";
import { colors, radius, spacing, typography, PRIORITY } from "../constants/theme";
import { db } from "../../firebaseConfig";

function getExpiryTime(food) {
  const raw = food.expiry;
  if (!raw) return Infinity;
  if (typeof raw?.toDate === "function") return raw.toDate().getTime();
  if (typeof raw === "string") return new Date(raw).getTime();
  return Infinity;
}

function isExpiringWithinDays(food, days = 2) {
  const t = getExpiryTime(food);
  if (t === Infinity) return false;
  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;
  return t >= now && t - now <= days * dayMs;
}

function sortByPriorityAndExpiry(items) {
  const order = { [PRIORITY.URGENT]: 0, [PRIORITY.HIGH]: 1, [PRIORITY.NORMAL]: 2 };
  return [...items].sort((a, b) => {
    const pa = order[a.priority] ?? 2;
    const pb = order[b.priority] ?? 2;
    if (pa !== pb) return pa - pb;
    const ea = getExpiryTime(a);
    const eb = getExpiryTime(b);
    return ea - eb; // soonest first
  });
}

const FILTER_ALL = "all";
const FILTER_URGENT = "urgent";
const FILTER_HIGH = "high";
const FILTER_EXPIRING = "expiring";

export default function FoodListScreen({ navigation }) {
  const { user, isNgo } = useContext(AuthContext);
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState(FILTER_ALL);

  const fetchFoods = useCallback(() => {
    const q = isNgo
      ? query(
          collection(db, "foods"),
          where("claimedBy", "==", null),
          orderBy("createdAt", "desc")
        )
      : query(
          collection(db, "foods"),
          where("submittedBy", "==", user?.uid),
          orderBy("createdAt", "desc")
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
  }, [isNgo, user?.uid]);

  useEffect(() => {
    if (!user?.uid && !isNgo) {
      setLoading(false);
      return () => {};
    }
    return fetchFoods();
  }, [fetchFoods, isNgo, user?.uid]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchFoods();
  }, [fetchFoods]);

  const filteredAndSorted = useMemo(() => {
    let list = foods;
    if (isNgo) {
      list = sortByPriorityAndExpiry(list);
      if (priorityFilter === FILTER_URGENT) list = list.filter((f) => f.priority === PRIORITY.URGENT);
      else if (priorityFilter === FILTER_HIGH) list = list.filter((f) => f.priority === PRIORITY.HIGH);
      else if (priorityFilter === FILTER_EXPIRING) list = list.filter((f) => isExpiringWithinDays(f, 2));
    }
    if (search.trim()) {
      const s = search.trim().toLowerCase();
      list = list.filter(
        (f) =>
          (f.name || "").toLowerCase().includes(s) ||
          (Array.isArray(f.ingredients) ? f.ingredients.join(" ") : String(f.ingredients || "")).toLowerCase().includes(s) ||
          (f.location || "").toLowerCase().includes(s)
      );
    }
    return list;
  }, [foods, isNgo, priorityFilter, search]);

  const handlePress = (food) => {
    navigation.navigate("FoodDetails", { food });
  };

  if (!user?.uid && !isNgo) {
    return (
      <View style={styles.centered}>
        <Text style={styles.emptySub}>Sign in to see your listings.</Text>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading…</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {isNgo && (
        <View style={styles.filterSection}>
          <View style={styles.searchRow}>
            <Ionicons name="search" size={20} color={colors.textMuted} style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by name, ingredients, location…"
              placeholderTextColor={colors.textMuted}
              value={search}
              onChangeText={setSearch}
            />
            {search.length > 0 && (
              <TouchableOpacity onPress={() => setSearch("")} hitSlop={12} style={styles.clearBtn}>
                <Ionicons name="close-circle" size={20} color={colors.textMuted} />
              </TouchableOpacity>
            )}
          </View>
          <View style={styles.chipRow}>
            <FilterChip label="All" active={priorityFilter === FILTER_ALL} onPress={() => setPriorityFilter(FILTER_ALL)} />
            <FilterChip label="Urgent" active={priorityFilter === FILTER_URGENT} onPress={() => setPriorityFilter(FILTER_URGENT)} />
            <FilterChip label="High" active={priorityFilter === FILTER_HIGH} onPress={() => setPriorityFilter(FILTER_HIGH)} />
            <FilterChip label="Expiring soon" active={priorityFilter === FILTER_EXPIRING} onPress={() => setPriorityFilter(FILTER_EXPIRING)} />
          </View>
        </View>
      )}

      {foods.length > 0 && !isNgo && (
        <View style={styles.searchRowWrap}>
          <Ionicons name="search" size={18} color={colors.textMuted} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search your listings…"
            placeholderTextColor={colors.textMuted}
            value={search}
            onChangeText={setSearch}
          />
        </View>
      )}

      {filteredAndSorted.length === 0 ? (
        <View style={styles.centered}>
          <Text style={styles.emptyTitle}>
            {isNgo ? "No matching foods" : "No food listings yet"}
          </Text>
          <Text style={styles.emptySub}>
            {isNgo
              ? "Try changing filters or search, or check back later."
              : "Add a listing from Home."}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredAndSorted}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <FoodCard
              food={item}
              onPress={handlePress}
              showClaimed={!isNgo}
              showPriority={true}
            />
          )}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
        />
      )}
    </View>
  );
}

function FilterChip({ label, active, onPress }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.chip, active && styles.chipActive]}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  filterSection: {
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.background,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchRowWrap: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: spacing.screen,
    marginVertical: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchIcon: { marginRight: spacing.sm },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.text,
  },
  clearBtn: { padding: 4 },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.full,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  chipText: { ...typography.bodySmall, fontWeight: "600", color: colors.textSecondary },
  chipTextActive: { color: colors.primary, fontWeight: "700" },
  list: { paddingVertical: spacing.md, paddingBottom: 32 },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.xxl,
  },
  loadingText: { marginTop: spacing.md, ...typography.body, color: colors.textSecondary },
  emptyTitle: { ...typography.titleSmall, marginBottom: spacing.sm, textAlign: "center" },
  emptySub: { ...typography.bodySmall, textAlign: "center", color: colors.textMuted },
});
