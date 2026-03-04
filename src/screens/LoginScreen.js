import { useContext, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Button from "../components/Button";
import { AuthContext } from "../context/AuthContext";
import { colors, radius, spacing, typography } from "../constants/theme";

export default function LoginScreen({ navigation }) {
  const { login } = useContext(AuthContext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setError("");
    if (!email.trim() || !password) {
      setError("Please enter email and password.");
      return;
    }
    setLoading(true);
    try {
      await login(email.trim(), password);
      navigation.replace("Main");
    } catch (err) {
      setError(err.message || "Login failed.");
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
          <View style={styles.logoWrap}>
            <Ionicons name="restaurant" size={40} color={colors.primary} />
          </View>
          <Text style={styles.title}>MealBridge</Text>
          <Text style={styles.subtitle}>Sign in to continue</Text>
        </View>

        {error ? (
          <View style={styles.errorWrap}>
            <Ionicons name="alert-circle" size={18} color={colors.error} />
            <Text style={styles.error}>{error}</Text>
          </View>
        ) : null}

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
        <Text style={styles.label}>Password</Text>
        <TextInput
          placeholder="••••••••"
          placeholderTextColor={colors.textMuted}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          style={styles.input}
        />

        <Button
          title={loading ? "Signing in…" : "Sign in"}
          onPress={handleLogin}
          disabled={loading}
          style={styles.loginBtn}
        />
        <Button
          title="Create an account"
          variant="secondary"
          onPress={() => navigation.navigate("Signup")}
          style={styles.signupBtn}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1, padding: spacing.screen, paddingTop: 80, justifyContent: "center" },
  header: { alignItems: "center", marginBottom: spacing.xxl },
  logoWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.lg,
  },
  title: { ...typography.title, fontSize: 28, marginBottom: 4 },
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
  loginBtn: { marginTop: 8, marginBottom: spacing.md },
  signupBtn: {},
});
