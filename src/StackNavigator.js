import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useContext } from "react";
import { ActivityIndicator, View } from "react-native";
import { colors } from "./constants/theme";
import { AuthContext } from "./context/AuthContext";
import FoodDetailsScreen from "./screens/FoodDetailsScreen";
import FoodFormScreen from "./screens/FoodFormScreen";
import FoodListScreen from "./screens/FoodListScreen";
import HomeScreen from "./screens/HomeScreen";
import LoginScreen from "./screens/LoginScreen";
import MyCollectionsScreen from "./screens/MyCollectionsScreen";
import ProfileCompleteScreen from "./screens/ProfileCompleteScreen";
import SignupScreen from "./screens/SignupScreen";

const Stack = createNativeStackNavigator();

function AuthStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Signup" component={SignupScreen} />
    </Stack.Navigator>
  );
}

function MainStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: colors.surface },
        headerTitleStyle: { fontWeight: "700", fontSize: 18, color: colors.text },
        headerTintColor: colors.primary,
        headerShadowVisible: false,
        headerBorderBottomWidth: 1,
        headerBorderBottomColor: colors.borderLight,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: "MealBridge" }}
      />
      <Stack.Screen
        name="FoodForm"
        component={FoodFormScreen}
        options={{ title: "Add food" }}
      />
      <Stack.Screen
        name="FoodList"
        component={FoodListScreen}
        options={{ title: "Food listings" }}
      />
      <Stack.Screen
        name="FoodDetails"
        component={FoodDetailsScreen}
        options={{ title: "Details" }}
      />
      <Stack.Screen
        name="MyCollections"
        component={MyCollectionsScreen}
        options={{ title: "My collections" }}
      />
    </Stack.Navigator>
  );
}

export default function StackNavigator() {
  const { user, userProfile, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <View style={[styles.loadingWrap, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  // Logged in but no profile (e.g. legacy account) – complete profile first
  if (user && !userProfile) {
    return (
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="ProfileComplete" component={ProfileCompleteScreen} />
      </Stack.Navigator>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {user ? (
        <Stack.Screen name="Main" component={MainStack} />
      ) : (
        <Stack.Screen name="Auth" component={AuthStack} />
      )}
    </Stack.Navigator>
  );
}

const styles = {
  loadingWrap: { flex: 1, justifyContent: "center", alignItems: "center" },
};
