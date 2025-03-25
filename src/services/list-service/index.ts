import { AxiosResponse, HttpStatusCode } from "axios";
import { APIS } from "@/shared/routes";
import { handleAxiosError } from "@/shared/utils";
import { toast } from "sonner";
import { ListTree } from "@/types/dashboard";
import axiosInstance from "@/configs/axios";

export const addListAndNestedList = async (
  data: { list_name: string; parent_list_id?: string },
  signal?: AbortSignal,
): Promise<string | undefined> => {
  try {
    toast.loading("Creating list...");

    const response: AxiosResponse = await axiosInstance.post(
      APIS.list.createListAndNestedList,
      data,
      { signal },
    );

    if (response.status !== HttpStatusCode.Created) {
      throw new Error(response.data?.message || "Failed to create list");
    }

    const responseData = response.data;
    toast.success("Created list");

    return responseData.id;
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const fetchLists = async (
  signal?: AbortSignal,
): Promise<ListTree[] | undefined> => {
  try {
    toast.loading("Fetching list...");

    const response: AxiosResponse = await axiosInstance.get(
      APIS.list.fetchList,
      {
        signal,
      },
    );

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(response.data?.message || "Failed to fetch list");
    }

    const responseData = response.data;
    toast.success("Fetched list");

    return responseData.list;
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const updateList = async (
  list_name: string,
  list_id: string,
  signal?: AbortSignal,
): Promise<boolean | undefined> => {
  try {
    toast.loading("Updating list...");

    const response: AxiosResponse = await axiosInstance.put(
      APIS.list.updateList(list_id),
      { list_name },
      { signal },
    );

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(response.data?.message || "Failed to update list");
    }
    toast.success("Updated list");

    return true;
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const updateListOrder = async (
  data: { id: string; order: number }[],
  signal?: AbortSignal,
): Promise<boolean | undefined> => {
  try {
    toast.loading("Updating list order...");

    const response: AxiosResponse = await axiosInstance.put(
      APIS.list.updateListOrder,
      { updates: data },
      { signal },
    );

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(response.data?.message || "Failed to update list order");
    }
    toast.success("Updated list order");

    return true;
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const deleteList = async (
  listId: string,
  signal?: AbortSignal,
): Promise<{ id: string; order: number }[] | undefined> => {
  try {
    toast.loading("Deleting list...");

    const response: AxiosResponse = await axiosInstance.delete(
      APIS.list.deleteList(listId),
      {
        signal,
      },
    );

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(response.data?.message || "Failed to delete list");
    }

    const responseData = response.data;
    toast.success("Deleted list");

    return responseData.siblingListOrders;
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};
