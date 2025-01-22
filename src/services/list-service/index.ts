import axios, { AxiosResponse, HttpStatusCode } from "axios";
import { APIS } from "@/shared/routes";
import { handleAxiosError } from "@/shared/utils";
import { toast } from "sonner";
import { ListTree, List } from "@/types/dashboard";

export const addListAndNestedList = async (
  data: { list_name: string; parent_list_id?: string },
  session: string,
  signal?: AbortSignal,
): Promise<List | undefined> => {
  try {
    toast.loading("Creating list...");

    const response: AxiosResponse = await axios.post(
      APIS.list.createListAndNestedList,
      data,
      { headers: { session }, signal },
    );

    if (response.status !== HttpStatusCode.Created) {
      throw new Error(response.data?.message || "Failed to create list");
    }

    const responseData = response.data;
    toast.success("Created list");

    return responseData.list;
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const fetchLists = async (
  session: string,
  signal?: AbortSignal,
): Promise<ListTree[] | undefined> => {
  try {
    toast.loading("Fetching list...");

    const response: AxiosResponse = await axios.get(APIS.list.fetchList, {
      headers: { session },
      signal,
    });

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
  session: string,
  signal?: AbortSignal,
): Promise<List | undefined> => {
  try {
    toast.loading("Updating list...");

    const response: AxiosResponse = await axios.put(
      APIS.list.updateList(list_id),
      { list_name },
      { headers: { session }, signal },
    );

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(response.data?.message || "Failed to update list");
    }

    const responseData = response.data;
    toast.success("Updated list");

    return responseData.list;
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const updateListOrder = async (
  data: { list_id: string | null; new_index: number; old_index: number },
  token: string,
  signal?: AbortSignal,
): Promise<List | undefined> => {
  try {
    toast.loading("Updating list order...");

    const response: AxiosResponse = await axios.put(
      APIS.list.updateListOrder,
      data,
      { headers: { Authorization: `Bearer ${token}` }, signal },
    );

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(response.data?.message || "Failed to update list order");
    }

    const responseData = response.data;
    toast.success("Updated list order");

    return responseData.list;
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};

export const deleteList = async (
  listId: string,
  session: string,
  signal?: AbortSignal,
): Promise<List | undefined> => {
  try {
    toast.loading("Deleting list...");

    const response: AxiosResponse = await axios.delete(
      APIS.list.deleteList(listId),
      {
        headers: { session },
        signal,
      },
    );

    if (response.status !== HttpStatusCode.Ok) {
      throw new Error(response.data?.message || "Failed to delete list");
    }

    const responseData = response.data;
    toast.success("Deleted list");

    return responseData.list;
  } catch (error: unknown) {
    handleAxiosError(error);
  } finally {
    toast.dismiss();
  }
};
