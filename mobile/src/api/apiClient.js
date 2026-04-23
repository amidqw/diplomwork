import axios from "axios";
import Constants from "expo-constants";

const configuredUrl =
  Constants.expoConfig?.extra?.apiUrl ||
  process.env.EXPO_PUBLIC_API_URL ||
  "http://10.0.2.2:5000";

const apiClient = axios.create({
  baseURL: configuredUrl,
  timeout: 10000,
});

export default apiClient;
