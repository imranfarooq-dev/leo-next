import { handleAxiosError } from "@/shared/utils";
import { HttpStatusCode } from "axios";
import { APIS } from "@/shared/routes";
import axiosInstance from "@/configs/axios";

export const fetchUser = async (signal?: AbortSignal) => {
  try {
    const response = await axiosInstance.get(APIS.user.fetchUser, {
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
