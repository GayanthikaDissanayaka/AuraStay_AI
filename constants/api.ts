import { Platform } from 'react-native';

/**
 * AuraStay ML API configuration.
 *
 * The ML recommendation API runs as a separate Flask/Python service.
 * In development, it runs on localhost:5000. For production, replace
 * with your deployed API URL.
 *
 * Note: Android emulators use 10.0.2.2 to reach the host machine's
 * localhost. iOS simulators can use localhost directly.
 */

const DEV_API_URL = Platform.select({
  android: 'http://10.0.2.2:5000',   // Android emulator → host localhost
  ios: 'http://localhost:5000',       // iOS simulator
  default: 'http://localhost:5000',   // Web / fallback
});

// TODO: Replace with your deployed API URL for production
const PROD_API_URL = 'https://your-production-api-url.com';

export const ML_API_URL = __DEV__ ? DEV_API_URL : PROD_API_URL;
