import axios from "axios";

// Create axios instance with default config
const axiosInstance = axios.create();

// Token provider function that will be set by the app
let tokenProvider: (() => Promise<string | null>) | null = null;

// Function to set the token provider
export const setTokenProvider = (provider: () => Promise<string | null>) => {
  tokenProvider = provider;
};

// Add a request interceptor
axiosInstance.interceptors.request.use(
  async (config) => {
    // If we have a token provider, get the token and add it to headers
    if (tokenProvider) {
      const token = await tokenProvider();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

export default axiosInstance;
