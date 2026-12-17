import { Stack, type ErrorBoundaryProps } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Toast from "react-native-toast-message";
import SaveLoginSync from "../components/main_layout/save_loginfunc";
import NoInternetStart from "../components/internet_error/startup/no_internetstart";
import VerificationPushSync from "../components/verification/backend/verificationPushSync";
import { ReportActionCategorySync } from "../components/notifications/push_notificationfunc";
import ImmersiveNavBar from "../components/system/immersiveNavBar";

export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return (
    <View style={styles.errorContainer}>
      <Text style={styles.errorTitle}>Something went wrong</Text>
      <Text style={styles.errorMessage}>{error.message}</Text>
      <TouchableOpacity style={styles.retryButton} onPress={retry} activeOpacity={0.85}>
        <Text style={styles.retryText}>Try again</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function RootLayout() {
  return (
    <NoInternetStart>
      <SaveLoginSync />
      <ReportActionCategorySync />
      <VerificationPushSync />
      <ImmersiveNavBar />
      <Toast />
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      />
    </NoInternetStart>
  );
}

const styles = StyleSheet.create({
  errorContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#55A3F0",
    padding: 24,
  },
  errorTitle: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 12,
    textAlign: "center",
  },
  errorMessage: {
    color: "#0f172a",
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 24,
    textAlign: "center",
  },
  retryButton: {
    alignItems: "center",
    backgroundColor: "#A8F0C6",
    borderRadius: 24,
    justifyContent: "center",
    minHeight: 44,
    paddingHorizontal: 24,
  },
  retryText: {
    color: "#000000",
    fontSize: 16,
    fontWeight: "600",
  },
});
