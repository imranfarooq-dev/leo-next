import { useEffect } from "react";
import { useAuth } from "@clerk/nextjs";
import { setTokenProvider } from "@/configs/axios";

export const AxiosProvider = ({ children }: { children: React.ReactNode }) => {
  const { getToken } = useAuth();

  useEffect(() => {
    // Set up the token provider
    setTokenProvider(async () => {
      try {
        return await getToken();
      } catch (error) {
        console.error("Error getting token:", error);
        return null;
      }
    });
  }, [getToken]);

  return <>{children}</>;
};
