import { useContext, useState } from "react";
import {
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
import { colors, radius, spacing, typography } from "../constants/theme";

export default function SignupScreen({ navigation }) {
  const { signup, USER_TYPES } = useContext(AuthContext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [userType, setUserType] = useState(USER_TYPES.RESTAURANT);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    setError("");
    if (!email.trim() || !password) {
      setError("Please enter email and password.");
      return;
    }
    if (password.length < 6) {
      setError("Password should be at least 6 characters.");
      return;
    }
    setLoading(true);
    try {
      await signup(email.trim(), password, userType);
      navigation.replace("Main");
    } catch (err) {
      setError(err.message || "Signup failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={60}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Create account</Text>
          <Text style={styles.subtitle}>Join as Restaurant or NGO</Text>
        </View>

        {error ? (
          <View style={styles.errorWrap}>
            <Ionicons name="alert-circle" size={18} color={colors.error} />
            <Text style={styles.error}>{error}</Text>
          </View>
        ) : null}

        <Text style={styles.label}>I am a</Text>
        <View style={styles.roleRow}>
          <TouchableOpacity
            onPress={() => setUserType(USER_TYPES.RESTAURANT)}
            style={[
              styles.roleChip,
              userType === USER_TYPES.RESTAURANT && styles.roleChipActive,
            ]}
          >
            <Ionicons
              name="restaurant"
              size={24}
              color={userType === USER_TYPES.RESTAURANT ? colors.primary : colors.textMuted}
            />
            <Text
              style={[
                styles.roleText,
                userType === USER_TYPES.RESTAURANT && styles.roleTextActive,
              ]}
            >
              Restaurant
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setUserType(USER_TYPES.NGO)}
            style={[
              styles.roleChip,
              userType === USER_TYPES.NGO && styles.roleChipActive,
            ]}
          >
            <Ionicons
              name="people"
              size={24}
              color={userType === USER_TYPES.NGO ? colors.primary : colors.textMuted}
            />
            <Text
              style={[
                styles.roleText,
                userType === USER_TYPES.NGO && styles.roleTextActive,
              ]}
            >
              NGO
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>Email</Text>
        <TextInput
          placeholder="you@example.com"
          placeholderTextColor={colors.textMuted}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          style={styles.input}
        />
        <Text style={styles.label}>Password (min 6 characters)</Text>
        <TextInput
          placeholder="••••••••"
          placeholderTextColor={colors.textMuted}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          style={styles.input}
        />

        <Button
          title={loading ? "Creating account…" : "Sign up"}
          onPress={handleSignup}
          disabled={loading}
          style={styles.signupBtn}
        />
        <Button
          title="Already have an account? Sign in"
          variant="ghost"
          onPress={() => navigation.navigate("Login")}
          style={styles.loginBtn}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1, padding: spacing.screen, paddingTop: 48, paddingBottom: 40 },
  header: { marginBottom: spacing.xl },
  title: { ...typography.title, fontSize: 24, marginBottom: 4 },
  subtitle: { ...typography.subtitle, marginBottom: 0 },
  errorWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fef2f2",
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.lg,
    gap: 8,
    borderWidth: 1,
    borderColor: "#fecaca",
  },
  error: { flex: 1, color: colors.error, fontSize: 14 },
  label: { ...typography.label, marginBottom: 6, marginTop: 4 },
  roleRow: { flexDirection: "row", gap: spacing.md, marginBottom: spacing.xl },
  roleChip: {
    flex: 1,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: "center",
    backgroundColor: colors.surface,
    gap: 8,
  },
  roleChipActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  roleText: { ...typography.body, fontWeight: "600", color: colors.textMuted },
  roleTextActive: { color: colors.primary, fontWeight: "700" },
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
  signupBtn: { marginTop: 8, marginBottom: spacing.md },
  loginBtn: {},
});
