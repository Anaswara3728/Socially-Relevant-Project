// MealBridge theme – warm, trustworthy, food-focused
export const colors = {
  background: "#faf8f5",
  surface: "#ffffff",
  surfaceElevated: "#ffffff",
  primary: "#c2410c",
  primaryLight: "#fff7ed",
  primaryDark: "#9a3412",
  secondary: "#1e3a2f",
  secondaryLight: "#ecfdf5",
  success: "#059669",
  warning: "#d97706",
  urgent: "#b91c1c",
  error: "#dc2626",
  text: "#1c1917",
  textSecondary: "#57534e",
  textMuted: "#a8a29e",
  border: "#e7e5e4",
  borderLight: "#f5f5f4",
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  screen: 20,
};

export const typography = {
  title: { fontSize: 26, fontWeight: "800", color: colors.text },
  titleSmall: { fontSize: 20, fontWeight: "700", color: colors.text },
  subtitle: { fontSize: 15, color: colors.textSecondary },
  body: { fontSize: 15, color: colors.text, lineHeight: 22 },
  bodySmall: { fontSize: 13, color: colors.textSecondary, lineHeight: 18 },
  label: { fontSize: 13, fontWeight: "600", color: colors.textSecondary },
  caption: { fontSize: 12, color: colors.textMuted },
  button: { fontSize: 16, fontWeight: "600" },
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
};

export const shadow = {
  card: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  button: {
    shadowColor: "#c2410c",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
};

// Priority for food collection (NGO)
export const PRIORITY = {
  URGENT: "urgent",
  HIGH: "high",
  NORMAL: "normal",
};

export const PRIORITY_LABELS = {
  [PRIORITY.URGENT]: "Urgent",
  [PRIORITY.HIGH]: "High",
  [PRIORITY.NORMAL]: "Normal",
};
