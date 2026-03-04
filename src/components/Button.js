import { Pressable, StyleSheet, Text } from "react-native";
import { colors, radius, shadow, spacing, typography } from "../constants/theme";

export default function Button({
  title,
  onPress,
  variant = "primary",
  disabled = false,
  style,
  textStyle,
  icon: Icon,
}) {
  const isSecondary = variant === "secondary";
  const isDanger = variant === "danger";
  const isGhost = variant === "ghost";

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        isSecondary && styles.buttonSecondary,
        isDanger && styles.buttonDanger,
        isGhost && styles.buttonGhost,
        disabled && styles.buttonDisabled,
        pressed && styles.pressed,
        style,
      ]}
    >
      {Icon ? <Icon size={20} color={isSecondary || isGhost ? colors.primary : "#fff"} style={styles.icon} /> : null}
      <Text
        style={[
          styles.text,
          isSecondary && styles.textSecondary,
          isDanger && styles.textDanger,
          isGhost && styles.textGhost,
          disabled && styles.textDisabled,
          textStyle,
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.lg,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 50,
    flexDirection: "row",
    ...shadow.button,
  },
  buttonSecondary: {
    backgroundColor: "transparent",
    borderWidth: 2,
    borderColor: colors.primary,
    shadowOpacity: 0,
    elevation: 0,
  },
  buttonDanger: {
    backgroundColor: colors.error,
    shadowColor: colors.error,
  },
  buttonGhost: {
    backgroundColor: "transparent",
    shadowOpacity: 0,
    elevation: 0,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  icon: {
    marginRight: spacing.sm,
  },
  text: {
    ...typography.button,
    color: "#fff",
  },
  textSecondary: {
    color: colors.primary,
  },
  textDanger: {
    color: "#fff",
  },
  textGhost: {
    color: colors.primary,
  },
  textDisabled: {
    color: colors.textMuted,
  },
});
