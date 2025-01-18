import { handleAxiosError } from "@/shared/utils";
import axios, { HttpStatusCode } from "axios";
import { APIS } from "@/shared/routes";

export const fetchUser = async (token: string, signal?: AbortSignal) => {
  try {
    const response = await axios.get(APIS.user.fetchUser, {
      headers: { Authorization: `Bearer ${token}` },
      signal,
    });

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(response.data?.message || "Failed to fetch user");
    }

    return response.data.data;
  } catch (error: unknown) {
    handleAxiosError(error);
  }
};
